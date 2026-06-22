import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Overview from '@/pages/Overview';
import Funnel from '@/pages/Funnel';
import Doctors from '@/pages/Doctors';
import Customers from '@/pages/Customers';
import Risks from '@/pages/Risks';
import Reports from '@/pages/Reports';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="funnel" element={<Funnel />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="customers" element={<Customers />} />
          <Route path="risks" element={<Risks />} />
          <Route path="reports" element={<Reports />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
