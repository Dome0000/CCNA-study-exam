import { describe, expect, it } from 'vitest';
import { CCNA_LABS } from '../data/labs';
import {
  autocompleteIosCommand,
  createDeviceState,
  createLabSession,
  evaluateLabTasks,
  executeIosCommand,
  getIosHelp,
  getIosPrompt,
  runCommandSequence,
} from './iosSimulator';

describe('iosSimulator core CLI engine', () => {
  it('handles mode transitions, prompts, immutability, and config save lifecycle', () => {
    const initial = createDeviceState(CCNA_LABS[1].devices[1]); // R1-Branch
    expect(getIosPrompt(initial)).toBe('R1-Branch>');
    expect(initial.configDirty).toBe(false);
    expect(initial.startupSaved).toBe(false);

    const r1 = executeIosCommand(initial, 'en');
    expect(r1.isError).toBe(false);
    expect(r1.prompt).toBe('R1-Branch#');
    // Original state must remain untouched
    expect(initial.mode).toBe('user');

    const r2 = executeIosCommand(r1.state, 'conf t');
    expect(r2.prompt).toBe('R1-Branch(config)#');

    const r3 = executeIosCommand(r2.state, 'hostname R1-EDGE');
    expect(r3.prompt).toBe('R1-EDGE(config)#');
    expect(r3.state.configDirty).toBe(true);
    expect(r3.state.startupSaved).toBe(false);

    const r4 = executeIosCommand(r3.state, 'int g0/0');
    expect(r4.prompt).toBe('R1-EDGE(config-if)#');

    const r5 = executeIosCommand(r4.state, 'do sh ip int br');
    expect(r5.isError).toBe(false);
    expect(r5.prompt).toBe('R1-EDGE(config-if)#');
    expect(r5.output.some((line) => line.includes('GigabitEthernet0/0'))).toBe(true);

    const r6 = executeIosCommand(r5.state, 'end');
    expect(r6.prompt).toBe('R1-EDGE#');

    const r7 = executeIosCommand(r6.state, 'copy run start');
    expect(r7.isError).toBe(false);
    expect(r7.configSaved).toBe(true);
    expect(r7.state.startupSaved).toBe(true);
    expect(r7.state.configDirty).toBe(false);

    // Editing again clears startupSaved until re-saved
    const r8 = runCommandSequence(r7.state, ['conf t', 'hostname R1-NEW']).state;
    expect(r8.configDirty).toBe(true);
    expect(r8.startupSaved).toBe(false);
  });

  it('supports interface range, Cisco abbreviations, ? help, Tab autocomplete, and realistic errors', () => {
    const sw = createDeviceState(CCNA_LABS[0].devices[2]); // SW1
    const seq = runCommandSequence(sw, [
      'en',
      'conf t',
      'int range fa0/1-2',
      'sw m ac',
      'sw ac vl 10',
      'end',
    ]);
    expect(seq.state.runningConfig.interfaces['FastEthernet0/1'].accessVlan).toBe(10);
    expect(seq.state.runningConfig.interfaces['FastEthernet0/2'].accessVlan).toBe(10);

    // Contextual ? help in privileged mode
    const helpLines = getIosHelp(seq.state, 'show ');
    expect(helpLines.some((l) => l.includes('running-config'))).toBe(true);
    expect(helpLines.some((l) => l.includes('vlan'))).toBe(true);

    // Inline ? execution returns help without error
    const inlineHelp = executeIosCommand(seq.state, 'show ip ?');
    expect(inlineHelp.isError).toBe(false);
    expect(inlineHelp.output.some((l) => l.includes('route'))).toBe(true);

    // Autocomplete unambiguous and ambiguous inputs
    const auto1 = autocompleteIosCommand(seq.state, 'conf');
    expect(auto1.completed).toBe('configure ');
    expect(auto1.suggestions).toEqual(['configure']);

    const inIface = runCommandSequence(seq.state, ['conf t', 'int fa0/1']).state;
    const autoAmbig = autocompleteIosCommand(inIface, 's');
    expect(autoAmbig.suggestions).toEqual(['switchport', 'shutdown']);

    // Realistic Cisco errors
    const invalidRes = executeIosCommand(seq.state, 'foobar baz');
    expect(invalidRes.isError).toBe(true);
    expect(invalidRes.output.some((l) => l.includes('Invalid input detected'))).toBe(true);

    const incompleteRes = executeIosCommand(seq.state, 'copy running-config');
    expect(incompleteRes.isError).toBe(true);
    expect(incompleteRes.output).toContain('% Incomplete command.');

    // Crypto key without domain-name must fail authentically
    const cryptoFail = executeIosCommand(
      runCommandSequence(sw, ['en', 'conf t']).state,
      'crypto key generate rsa',
    );
    expect(cryptoFail.isError).toBe(true);
    expect(cryptoFail.output[0]).toContain('domain-name');
  });
});

describe('CCNA 6 performance-based labs & referenceSolution verification', () => {
  it('defines 6 well-structured labs with valid SVG layout coordinates and tasks', () => {
    expect(CCNA_LABS).toHaveLength(6);
    for (const lab of CCNA_LABS) {
      expect(lab.tasks.length).toBeGreaterThanOrEqual(3);
      expect(lab.tasks.length).toBeLessThanOrEqual(5);
      expect(lab.scenarioTh.length).toBeGreaterThan(30);
      for (const dev of lab.devices) {
        expect(dev.x).toBeGreaterThanOrEqual(80);
        expect(dev.x).toBeLessThanOrEqual(520);
        expect(dev.y).toBeGreaterThanOrEqual(60);
        expect(dev.y).toBeLessThanOrEqual(240);
      }
    }
  });

  for (const lab of CCNA_LABS) {
    it(`Lab ${lab.number} (${lab.id}): fails initially and passes 100% after referenceSolution`, () => {
      const session = createLabSession(lab);

      // Before executing any commands, every task must be incomplete
      const initialEval = evaluateLabTasks(lab, session);
      expect(initialEval).toHaveLength(lab.tasks.length);
      expect(initialEval.every((t) => !t.passed)).toBe(true);

      // Execute referenceSolution per device, ensuring zero command errors
      for (const [deviceId, commands] of Object.entries(lab.referenceSolution)) {
        let devState = session[deviceId];
        expect(devState).toBeDefined();
        for (const cmd of commands) {
          const res = executeIosCommand(devState, cmd);
          expect(res.isError, `Command "${cmd}" failed on ${deviceId}: ${res.output.join(' ')}`).toBe(
            false,
          );
          devState = res.state;
        }
        session[deviceId] = devState;
      }

      // After referenceSolution, 100% of tasks must pass
      const finalEval = evaluateLabTasks(lab, session);
      for (const taskResult of finalEval) {
        expect(taskResult.passed, `Task ${taskResult.taskId} failed: ${taskResult.detailTh}`).toBe(
          true,
        );
      }
    });
  }

  it('supports abbreviated alternative solutions and dynamic OSPF / NAT show outputs', () => {
    // Lab 1 with full Cisco abbreviations
    const lab1 = CCNA_LABS[0];
    const s1 = createLabSession(lab1);
    s1['sw1'] = runCommandSequence(s1['sw1'], [
      'en',
      'conf t',
      'vlan 10',
      'name Sales',
      'vlan 20',
      'name IT',
      'int fa0/1',
      'sw m ac',
      'sw ac vl 10',
      'int fa0/2',
      'sw m ac',
      'sw ac vl 20',
      'int g0/1',
      'sw m tr',
      'sw tr al vl 10,20',
      'end',
    ]).state;
    expect(evaluateLabTasks(lab1, s1).every((t) => t.passed)).toBe(true);

    // Lab 3 OSPF dynamic neighbor output
    const lab3 = CCNA_LABS[2];
    const s3 = createLabSession(lab3);
    s3['r1'] = runCommandSequence(s3['r1'], lab3.referenceSolution['r1']).state;
    const ospfNbr = executeIosCommand(s3['r1'], 'sh ip ospf ne');
    expect(ospfNbr.output.some((l) => l.includes('2.2.2.2') && l.includes('FULL/DR'))).toBe(true);

    // Lab 4 with numbered extended ACL 101 and port names ssh / www
    const lab4 = CCNA_LABS[3];
    const s4 = createLabSession(lab4);
    s4['r1'] = runCommandSequence(s4['r1'], [
      'en',
      'conf t',
      'access-list 101 deny tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq ssh',
      'access-list 101 permit tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq www',
      'access-list 101 permit ip any any',
      'int g0/0',
      'ip access-group 101 in',
      'end',
    ]).state;
    expect(evaluateLabTasks(lab4, s4).every((t) => t.passed)).toBe(true);

    // Lab 5 PAT dynamic NAT translations output
    const lab5 = CCNA_LABS[4];
    const s5 = createLabSession(lab5);
    s5['r1'] = runCommandSequence(s5['r1'], lab5.referenceSolution['r1']).state;
    const natTrans = executeIosCommand(s5['r1'], 'sh ip nat tr');
    expect(natTrans.output.some((l) => l.includes('203.0.113.2:1025'))).toBe(true);
  });
});
