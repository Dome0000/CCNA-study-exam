import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { ProgressProvider } from './context/ProgressContext';
import { ThemeProvider } from './context/ThemeContext';
import { STUDY_DOMAINS } from './data/domains';

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ThemeProvider>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('CCNA Mastery Hub AppShell & Blueprint Integrity', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.add('dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });

  it('enforces exact CCNA 200-301 v1.1 domain weights summing to 100%', () => {
    const weights = STUDY_DOMAINS.map((d) => ({
      id: d.id,
      slug: d.slug,
      weight: d.weightPercent,
    }));
    expect(weights).toEqual([
      { id: 1, slug: 'network-fundamentals', weight: 20 },
      { id: 2, slug: 'network-access', weight: 20 },
      { id: 3, slug: 'ip-connectivity', weight: 25 },
      { id: 4, slug: 'ip-services', weight: 10 },
      { id: 5, slug: 'security-fundamentals', weight: 15 },
      { id: 6, slug: 'automation-programmability', weight: 10 },
    ]);
    const total = STUDY_DOMAINS.reduce((sum, d) => sum + d.weightPercent, 0);
    expect(total).toBe(100);
  });

  it('renders AppShell navigation, dashboard content, and unofficial disclaimer', () => {
    renderApp('/');

    expect(
      screen.getByText('ศูนย์ควบคุมการเตรียมสอบ CCNA 200-301 v1.1'),
    ).toBeInTheDocument();
    expect(screen.getByText('Study Hub')).toBeInTheDocument();
    expect(screen.getAllByText('CLI Lab Arena').length).toBeGreaterThan(0);
    expect(screen.getByText('Subnetting Trainer')).toBeInTheDocument();
    expect(screen.getAllByText('Mock Exam 200-301').length).toBeGreaterThan(0);
    expect(
      screen.getByText(/ไม่ได้รับการรับรอง|ไม่มีส่วนเกี่ยวข้อง.*Cisco Systems/i),
    ).toBeInTheDocument();
  });

  it('toggles between dark and light theme and persists preference', () => {
    renderApp('/');

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    const toggleBtn = screen.getByRole('button', {
      name: /เปลี่ยนเป็นโหมดสว่าง/i,
    });
    fireEvent.click(toggleBtn);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(window.localStorage.getItem('ccna-mastery-theme')).toBe('light');
  });

  it('renders domain detail page with interactive diagram slot for /study/:slug', () => {
    renderApp('/study/ip-connectivity');

    expect(screen.getByText('IP Connectivity')).toBeInTheDocument();
    expect(screen.getByText('SVG Slot: ospf-neighbor')).toBeInTheDocument();
  });
});
