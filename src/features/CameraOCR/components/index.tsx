import Camera from "@/components/elements/camera/Camera";
import axios from "axios";
import { useState } from "react";
import TesseractOCR from "../hooks";
import { createWorker } from "tesseract.js";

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

export default function CameraOCR() {
    const [isCaptureEnable, setCaptureEnable] = useState<boolean>(false);
    const [readText, setReadText] = useState<string>('');
    const capture = (imageSrc: string) => {
        if (imageSrc) {


            // TesseractOCR({img: dataURLtoBlob(imageSrc)})

            let params = new FormData();
            // params.append("image", dataURLtoBlob('https://tesseract.projectnaptha.com/img/eng_bw.png'), "testImage.png");
            params.append("image", dataURLtoBlob(imageSrc), "testImage.png");
            let post_api = axios.create({
                headers: {
                    "Content-Type": "multipart/form-data",
                    Accept: "multipart/form-data",
                },
            });
            post_api
                .post<File>('/api/img/ul', params, {
                    responseType: "blob",
                })
                .then(
                    // (response) => response.status === 200 && setAudioFile(response.data)
                    (response) => {
                        console.log('post_api then', response.status)
                        console.log('post_api then', response.data)
                        setReadText(response.data.name);
                    }
                )
                .catch((error) => console.log(error));
        }
    };
    return (
        <div>
            <h1>{readText}</h1>
            <button title="test"
             onClick={()=>{
                axios.post('/api/img/ul', 'test').then((res)=>{
                    setReadText(res.data.name);
                })
            }}>TEST</button>
            {isCaptureEnable || (
                <button onClick={() => setCaptureEnable(true)}>開始</button>
            )}
            {isCaptureEnable && <Camera sendCapture={capture} />}

        </div>
    )
}