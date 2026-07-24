// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from 'next'
import Tesseract, { createWorker } from 'tesseract.js';
import formidable from "formidable";
import { createWriteStream } from "fs";
const fs = require('fs');

// import IncomingForm from 'formidable/Formidable';
const dataURLtoBlob = (dataurl: string) => {
    let arr = dataurl.split(",");
    let mime = "image";
    let test = arr[0].match(/:(.*?);/);
    if (test !== null) {
        mime = test[1];
    }
    let bstr = atob(arr[1]),
        n = bstr.length,
        u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
};

type Data = {
    name: string
}
export const config = {
    api: {
        bodyParser: false,
    },
};
async function test() {
    console.log('/api/img/ul async');
    const worker = await createWorker('jpn_vert');
    // const data: Tesseract.RecognizeResult = await worker.recognize(image);
    // const data: Tesseract.RecognizeResult = await worker.recognize('https://camo.qiitausercontent.com/bcaed9e4d819011d36d7d61940fda6dcce0e3b99/68747470733a2f2f71696974612d696d6167652d73746f72652e73332e61702d6e6f727468656173742d312e616d617a6f6e6177732e636f6d2f302f3136353730352f30623636333165652d336530362d613337332d626465622d3561366565356637613631612e6a706567');
    const data: Tesseract.RecognizeResult = await worker.recognize('https://faq.nec-lavie.jp/qasearch/1007/doc/answer/image/018/018116/018116g.png');
    // const data: Tesseract.RecognizeResult = await worker.recognize('https://tesseract.projectnaptha.com/img/eng_bw.png');
    console.log(data.data.text);
    await worker.terminate();

    return data.data.text;
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<Data>
) {
    console.log('/api/img/ul handler');
    if (req.method !== "POST") { console.log('req.method !== "POST"'); return; }

    // var result = await test()
    // res.status(200).json({ name: result })

    const form = formidable({ multiples: true, uploadDir: __dirname });
    // var form = new formidable.IncomingForm()

    form.parse(req, async function (err, fields, files: formidable.Files) {
        if (err) {
            res.status(500).json({ name: err });
            res.end();
            return;
        }

        // ここでinput[type="text"]の{name:値}が取得できる
        console.log('form.parse fields', fields);

        for await (const [i, v] of Object.entries(files)) {
            console.log('form.parse i', i);
            // ここにファイルのデータが入っているがどうやってサーバー内に書き出すか分からない
            console.log('form.parse v', v);
            console.log('form.parse image', files['image']);
            if (v !== undefined) {
                (async () => {
                    const path = v?.at(0)?.filepath
                    if (path !== undefined) {
                        var image = fs.readFileSync(path);
                        // const worker = await createWorker('jpn');
                        const worker = await createWorker('jpn');
                        const data: Tesseract.RecognizeResult = await worker.recognize(image);
                        // const data: Tesseract.RecognizeResult = await worker.recognize('https://camo.qiitausercontent.com/bcaed9e4d819011d36d7d61940fda6dcce0e3b99/68747470733a2f2f71696974612d696d6167652d73746f72652e73332e61702d6e6f727468656173742d312e616d617a6f6e6177732e636f6d2f302f3136353730352f30623636333165652d336530362d613337332d626465622d3561366565356637613631612e6a706567');
                        // const data: Tesseract.RecognizeResult = await worker.recognize('https://tesseract.projectnaptha.com/img/eng_bw.png');
                        console.log(data.data.text);
                        await worker.terminate();
                        res.status(200).json({ name: data.data.text })
                    }
                })();
            }
        }
    })

}
