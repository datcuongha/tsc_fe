import { CONFIG } from 'src/config-global';

import { DmMaPhiView } from 'src/sections/VP/danhMuc/danhMucMaPhi/view';

export default function Page() {
  return (
    <>
      <title>{`Danh mục mã phí - ${CONFIG.appName}`}</title>

      <DmMaPhiView />
    </>
  );
}
