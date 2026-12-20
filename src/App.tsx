import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { DashboardPage } from './pages/DashboardPage';
import { DomainDetailPage } from './pages/DomainDetailPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { LabArenaPage } from './pages/LabArenaPage';
import { MockExamPage } from './pages/MockExamPage';
import { StudyHubPage } from './pages/StudyHubPage';
import { SubnetTrainerPage } from './pages/SubnetTrainerPage';

export function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/study" element={<StudyHubPage />} />
        <Route path="/study/:slug" element={<DomainDetailPage />} />
        <Route path="/labs" element={<LabArenaPage />} />
        <Route path="/subnetting" element={<SubnetTrainerPage />} />
        <Route path="/exam" element={<MockExamPage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default App;
