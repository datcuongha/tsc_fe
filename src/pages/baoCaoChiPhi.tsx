import { CONFIG } from 'src/config-global';

import { BaoCaoChiPhiView } from 'src/sections/VP/baoCaoChiPhi/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Báo cáo chi phí - ${CONFIG.appName}`}</title>

      <BaoCaoChiPhiView />
    </>
  );
}
