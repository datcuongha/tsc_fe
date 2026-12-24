import { CONFIG } from 'src/config-global';

import { DmLoaiVB } from 'src/sections/VP/danhMuc/danhMucLoaiVB/view';

export default function Page() {
  return (
    <>
      <title>{`Danh mục loại văn bản - ${CONFIG.appName}`}</title>
      
      <DmLoaiVB/>
    </>
  );
}
