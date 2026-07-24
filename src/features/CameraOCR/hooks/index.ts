import Tesseract, { createWorker, Worker, ImageLike } from "tesseract.js";
import TessBaseAPI from "tesseract.js"

type LoggerResult = {
    workerId: string;
    jobId: string;
    status: string;
    progress: number;
};

async function recognize(imageLike: ImageLike) {
    (async () => {
        const worker = await createWorker({ langPath: 'eng' });
        const data = await worker.recognize('https://tesseract.projectnaptha.com/img/eng_bw.png');
        console.log(data);
        await worker.terminate();
    })();

    // Tesseract.recognize(imageLike, {
    //     lang: "jpn",
    //     tessedit_pageseg_mode: "RAW_LINE",
    //     tessedit_char_whitelist: "",
    // }
    // ).progress((ocrProgressFunc)=>{

    // })
    // .then((ocrResultFunc)=>{

    // });


    // const worker = createWorker({
    //     logger: (log: LoggerResult) => {
    //         // ここを書いてあげることで tesseract.js が内部で出力するログが取得出来る。
    //         // jobId とか progress とかも取れるので、これでプログレスバーを表示してあげたりといったことも可能。
    //         console.log('TesseractOCR recognize logger', { log });
    //     },
    // });
    // await worker.loadLanguage("jpn");
    // await worker.initialize("jpn");
    // const { data: { text } } = await worker.recognize(imageLike);
    // await worker.terminate();
    // console.log('TesseractOCR recognize', text);

    // return text;
}

export default function TesseractOCR(param: any) {

    // 以下の画像をファイルから読み込む方法については自由です
    // Tesseract.ImageLike という型の定義は以下の様な感じなので、
    // マジでなんでも渡せると思います。
    // type ImageLike = string | HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | CanvasRenderingContext2D | File | Blob | ImageData | Buffer

    // console.log('TesseractOCR', typeof (param.img))
    // const result = recognize(param.img).then((value: string) => {
    //     console.log('TesseractOCR', value);
    // }).catch((error) => {
    //     console.log('TesseractOCR error', error);

    // })

    // const input = document.getElementById("input");
    // if (input == null) {
    //     return;
    // }
    // input.onchange = async (event) => {
    //     // const file = input.files[0];
    //     // const result = await recognize(file);

    //     // console.log(result);
    // };

}
