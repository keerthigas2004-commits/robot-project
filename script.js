const URL = "https://teachablemachine.withgoogle.com/models/XXXX/"; // replace with your model
let model, maxPredictions;

async function init() {
  const modelURL = URL + "model.json";
  const metadataURL = URL + "metadata.json";

  model = await tmImage.load(modelURL, metadataURL);
  maxPredictions = model.getTotalClasses();
}

init();

document.getElementById("imageUpload").addEventListener("change", handleImage);

async function handleImage(event) {
  const file = event.target.files[0];
  const img = document.getElementById("uploadedImage");
  img.src = URL.createObjectURL(file);
  img.style.display = "block";

  img.onload = async () => {
    const prediction = await model.predict(img);
    console.log(prediction);

    // show best class
    let bestClass = prediction[0].className;
    let bestProb = prediction[0].probability;
    for (let i = 1; i < prediction.length; i++) {
      if (prediction[i].probability > bestProb) {
        bestClass = prediction[i].className;
        bestProb = prediction[i].probability;
      }
    }
    document.getElementById("prediction").innerText =
      "Prediction: " + bestClass + " (" + (bestProb * 100).toFixed(2) + "%)";
  };
}
