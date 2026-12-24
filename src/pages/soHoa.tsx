import { CONFIG } from 'src/config-global';

import { SoHoaView } from 'src/sections/VP/soHoa/view';

export default function Page() {
  return (
    <>
      <title>{`Số hoá - ${CONFIG.appName}`}</title>
      
      <SoHoaView />
    </>
  );
}
