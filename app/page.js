import Chapter from "@/components/Chapter";
import Cover from "@/components/Cover";
import { Opening, Courting, Inspection, CatchRats, Procession } from "@/components/Games";
import Wishes from "@/components/Wishes";
import PhotoStrip from "@/components/PhotoStrip";
import { Fortune, WishTree } from "@/components/Newyear";
import Art from "@/components/Art";
import { CONFIG } from "@/lib/config";

export default function Home() {
  return (
    <main>
      <Cover />
      <header className="hero">
        {/* <p>Trăm năm tình viên mãn</p> */}
        <h1>Mèo rước Dê</h1>
        {/* <p className="names">{CONFIG.groom} 💞 {CONFIG.bride}</p> */}
      </header>

      <Chapter id="mo-man" number={1} mc="Loa loa loa! Cả làng ra mà xem, Mèo sắp rước Dê về dinh!">
        <Opening />
      </Chapter>
      <Chapter id="tim-hieu" number={2} mc="Mèo thì mê cá, Dê chỉ mê rau. Thế mà cũng nên duyên mới tài!">
        <Courting />
      </Chapter>
      <Chapter id="dam-ngo" number={3} countdown mc="Qua được cái ngõ nhà Dê thì mới tính chuyện tiếp.">
        <Inspection />
      </Chapter>
      <Chapter id="an-hoi" number={4} countdown mc="Ban tổ chức nhà Chuột, làm ơn đừng ăn hết bánh cốm!">
        <CatchRats />
      </Chapter>
      <Chapter id="ruoc-dau" number={5} countdown mc="Chú rể cưỡi ngựa, cô dâu ngồi kiệu, chuột đi bộ!">
        <Procession />
      </Chapter>
      <Chapter id="tiec-cuoi" number={6} countdown mc="Ăn cỗ thì ăn, nhớ chụp hình và để lại lời hay ý đẹp.">
        <PhotoStrip />
        <Wishes />
      </Chapter>
      <Chapter id="xuan-moi" number={7} mc="Tết Đinh Mùi đến rồi, đúng năm của cô dâu. Ai xin lộc thì lại đây!">
        <WishTree />
        <Fortune />
      </Chapter>

      <footer>
        <div className="couple">
          <Art name="rat" />
          <Art name="pig" />
          <Art name="rat" />
        </div>
        {/* <p>Cảm ơn bạn đã đến chung vui với {CONFIG.groom} & {CONFIG.bride} 💞</p> */}
      </footer>
    </main>
  );
}
