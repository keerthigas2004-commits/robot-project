const URL = "https://teachablemachine.withgoogle.com/models/XXXX/"; // your model url
let model, webcam;

async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";
    model = await tmPose.load(modelURL, metadataURL);

    const size = 200;
    const flip = true;
    webcam = new tmPose.Webcam(size, size, flip);
    await webcam.setup();
    await webcam.play();
    window.requestAnimationFrame(loop);

    document.getElementById("status").innerText = "Camera started!";
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const { pose, posenetOutput } = await model.estimatePose(webcam.canvas);
    const prediction = await model.predict(posenetOutput);

    let command = "0"; // stop by default
    prediction.forEach(p => {
        if (p.probability > 0.9) {
            if (p.className === "Forward") command = "1";
            if (p.className === "Backward") command = "2";
            if (p.className === "Left") command = "3";
            if (p.className === "Right") command = "4";
            if (p.className === "Stop") command = "0";
        }
    });

    sendToThingSpeak(command);
}

function sendToThingSpeak(cmd) {
    const WRITE_API_KEY = "YOUR_WRITE_API_KEY"; // put your ThingSpeak Write API key
    fetch(`https://api.thingspeak.com/update?api_key=${WRITE_API_KEY}&field1=${cmd}`);
}
