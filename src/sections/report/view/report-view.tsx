import { useParams } from 'react-router-dom';

import { clean } from 'src/routes/reportGate';
import { useMyReports } from 'src/routes/hooks/getDsApi';

import { DashboardContent } from 'src/layouts/dashboard';

export function ReportView() {
  const { report } = useParams();

  const { data = [] } = useMyReports();

  const currentReport = data.find((item) => clean(item.location) === clean(report));

  return (
    <DashboardContent
      maxWidth="xl"
      sx={{ height: 'calc(94vh)', width: '100%', overflow: 'hidden', p: 1 }}
    >
      <iframe
        title={currentReport?.title}
        height="100%"
        width="100%"
        src={currentReport?.link}
        frameBorder={0}
        style={{ border: 0, display: 'block' }}
        allowFullScreen
      />
    </DashboardContent>
  );
}
