/*
=========================================
Image Compressor Using Hex Encoding
=========================================
*/

const imageInput = document.getElementById("imageInput");
const originalCanvas = document.getElementById("originalCanvas");
const reconstructedCanvas = document.getElementById("reconstructedCanvas");

const compressBtn = document.getElementById("compressBtn");
const reconstructBtn = document.getElementById("reconstructBtn");
const downloadBtn = document.getElementById("downloadBtn");

const progressBar = document.getElementById("progressBar");

let imageFile = null;
let compressedData = null;
let imageWidth = 0;
let imageHeight = 0;

/*
=========================================
Theme Toggle
=========================================
*/

document.getElementById("themeToggle")
.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

/*
=========================================
Drag & Drop Upload
=========================================
*/

const dropZone = document.getElementById("dropZone");

dropZone.addEventListener("dragover", e => {
    e.preventDefault();
    dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", e => {

    e.preventDefault();

    dropZone.classList.remove("dragover");

    const file = e.dataTransfer.files[0];

    if(file){
        loadImage(file);
    }
});

imageInput.addEventListener("change", e => {
    loadImage(e.target.files[0]);
});

/*
=========================================
Load Image
=========================================
*/

function loadImage(file){

    imageFile = file;

    const reader = new FileReader();

    reader.onload = function(event){

        const img = new Image();

        img.onload = function(){

            imageWidth = img.width;
            imageHeight = img.height;

            const ctx = originalCanvas.getContext("2d");

            originalCanvas.width = imageWidth;
            originalCanvas.height = imageHeight;

            ctx.drawImage(img,0,0);

            const sizeKB = (file.size/1024).toFixed(2);

            document.getElementById("originalSize")
            .textContent = sizeKB + " KB";
        };

        img.src = event.target.result;
    };

    reader.readAsDataURL(file);
}

/*
=========================================
Compression Logic
=========================================
*/

compressBtn.addEventListener("click", compressImage);

function compressImage(){

    const ctx = originalCanvas.getContext("2d");

    const imageData = ctx.getImageData(
        0,
        0,
        imageWidth,
        imageHeight
    );

    const pixels = imageData.data;

    compressedData = [];

    progressBar.style.width = "0%";

    let totalPixels = pixels.length / 4;

    for(let i=0;i<pixels.length;i+=4){

        const r = pixels[i];
        const g = pixels[i+1];
        const b = pixels[i+2];

        /*
        RGB → HEX
        */

        const hex =
            "#" +
            r.toString(16).padStart(2,"0") +
            g.toString(16).padStart(2,"0") +
            b.toString(16).padStart(2,"0");

        compressedData.push(hex);

        const progress =
            (i / pixels.length) * 100;

        progressBar.style.width =
            progress + "%";
    }

    progressBar.style.width = "100%";

    const hexString =
        JSON.stringify({
            width:imageWidth,
            height:imageHeight,
            pixels:compressedData
        });

    const sizeKB =
        (new Blob([hexString]).size / 1024)
        .toFixed(2);

    document.getElementById("hexSize")
    .textContent = sizeKB + " KB";

    const originalSize = imageFile.size;

    const compressedSize =
        new Blob([hexString]).size;

    const ratio =
        (
            (1 -
            compressedSize /
            originalSize)
            * 100
        ).toFixed(2);

    document.getElementById("ratio")
    .textContent = ratio + "%";
}

/*
=========================================
Download Hex Data
=========================================
*/

downloadBtn.addEventListener("click", ()=>{

    if(!compressedData){
        alert("Compress image first");
        return;
    }

    const data = JSON.stringify({
        width:imageWidth,
        height:imageHeight,
        pixels:compressedData
    });

    const blob =
        new Blob([data],
        {type:"text/plain"});

    const a =
        document.createElement("a");

    a.href =
        URL.createObjectURL(blob);

    a.download =
        "compressed_hex.txt";

    a.click();
});

/*
=========================================
Reconstruct Image
=========================================
*/

reconstructBtn.addEventListener(
    "click",
    reconstructImage
);

function reconstructImage(){

    if(!compressedData){
        alert("Compress image first");
        return;
    }

    reconstructedCanvas.width =
        imageWidth;

    reconstructedCanvas.height =
        imageHeight;

    const ctx =
        reconstructedCanvas.getContext("2d");

    const imageData =
        ctx.createImageData(
            imageWidth,
            imageHeight
        );

    let index = 0;

    compressedData.forEach(hex=>{

        const r =
            parseInt(
                hex.substr(1,2),
                16
            );

        const g =
            parseInt(
                hex.substr(3,2),
                16
            );

        const b =
            parseInt(
                hex.substr(5,2),
                16
            );

        imageData.data[index++] = r;
        imageData.data[index++] = g;
        imageData.data[index++] = b;
        imageData.data[index++] = 255;
    });

    ctx.putImageData(
        imageData,
        0,
        0
    );
}