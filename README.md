# CropWise – Smart Crop Recommendation System 🌱

CropWise is an AI-powered crop recommendation application that helps users identify suitable crops based on key soil nutrients and environmental conditions. It uses a trained Machine Learning model to generate a crop prediction and can retrieve current weather information for a selected location.

The project was developed as part of **Doomsnight 2026**, a seven-day machine learning hackathon organized by **GDG on Campus – NSEC**.

> **Note:** CropWise is an educational decision-support prototype. Its recommendations are based on the dataset and model used in this project; they are not a substitute for local agricultural expertise or soil testing.

---

## ✨ Features

- **AI-based crop prediction:** Recommends a crop using soil and environmental inputs.
- **Top crop suggestions:** Displays additional high-ranking crop recommendations where available.
- **Soil parameter analysis:** Uses Nitrogen (N), Phosphorus (P), and Potassium (K) values, along with pH.
- **Weather information:** Integrates WeatherAPI to retrieve current weather information for a selected location.
- **Interactive web dashboard:** React-based interface for entering details and viewing results.
- **REST API backend:** FastAPI serves the prediction and weather functionality.
- **Model loading:** Loads the trained model from a Joblib file rather than training it for every request.

## 🧰 Tech Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, Random Forest Classifier |
| Data processing | Pandas, NumPy |
| Model persistence | Joblib |
| Weather data | WeatherAPI |
| API testing | Pytest |
| Frontend development | Node.js, npm |

## 🧠 How It Works

1. The user enters the required soil and environmental information and selects a location.
2. The frontend sends the required prediction data to the FastAPI backend.
3. The backend validates the input and loads the saved Random Forest model.
4. The model processes the following seven features:

   | Feature | Description |
   |---|---|
   | `N` | Nitrogen value in the soil dataset |
   | `P` | Phosphorus value in the soil dataset |
   | `K` | Potassium value in the soil dataset |
   | `temperature` | Temperature in the dataset's expected unit |
   | `humidity` | Relative humidity in the dataset's expected unit |
   | `ph` | Soil pH value |
   | `rainfall` | Rainfall value in the dataset's expected unit |

5. The backend returns the predicted crop and, where implemented, the top alternative recommendations.
6. The frontend displays the result. The weather service can retrieve current conditions for the selected location.

**Important:** The model expects the feature names, order, units, and value ranges used during training. Keep the training and prediction preprocessing consistent.

## 📊 Machine Learning Model

The project uses a **Random Forest Classifier** trained on a crop recommendation dataset.

| Item | Project detail |
|---|---|
| Dataset used during development | `Crop_recommendation.csv` |
| Dataset shape reported during training | 2,200 rows × 8 columns |
| Input features | 7 |
| Target | `label` (crop category) |
| Crop categories reported | 22 |
| Algorithm | Random Forest Classifier |
| Saved model | `crop_model.joblib` |
| Model format | Joblib |

During the reported training run, the model achieved approximately **99.32% accuracy** on the evaluation split used by the training script. This is a result from that particular dataset and split; it does not guarantee the same performance on new regions, seasons, farms, or real-world soil measurements.

### Train the model

From the backend directory, make sure the dataset is located at the path expected by `train_model.py` (the project uses a `data` directory), then run:

```bash
python train_model.py
```

The training script should save the trained model to:

```text
backend/models/crop_model.joblib
```

The backend's model loader uses this file by default. If your configuration uses a different location, set `MODEL_PATH` accordingly.

## 📁 Project Structure

The structure below represents the main project components. Your exact repository may contain additional files or slightly different names.

```text
CropWise/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── config.py
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── model_loader.py
│   │   │   ├── predictor.py
│   │   │   └── weather_service.py
│   │   └── ...
│   ├── data/
│   │   └── Crop_recommendation.csv
│   ├── models/
│   │   └── crop_model.joblib
│   ├── tests/
│   ├── train_model.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Run Locally

### Prerequisites

Install the following before starting:

- Python 3.10 or later (use the version supported by your backend dependencies)
- Node.js and npm
- Git
- A WeatherAPI key for live weather functionality

### 1. Clone the repository

Replace the placeholder with your GitHub repository URL:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_REPOSITORY_FOLDER>
```

### 2. Set up the backend

Open a terminal in the project root:

```bash
cd backend
```

Create and activate a virtual environment.

**Windows PowerShell:**

```powershell
py -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv venv
source venv/bin/activate
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend directory if your configuration loads environment variables from that file:

```env
WEATHERAPI_KEY=your_weatherapi_key
MODEL_PATH=models/crop_model.joblib
```

Do not commit the `.env` file or expose your API key in frontend code or public repositories. If your configuration reads environment variables directly, set them in your terminal or hosting provider instead.

Make sure the trained model exists at the configured `MODEL_PATH`. Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

If your FastAPI application instance is defined in a different module, adjust `app.main:app` to match its actual Python import path.

The local API should be available at:

- API base: `http://127.0.0.1:8000`
- Interactive API documentation: `http://127.0.0.1:8000/docs`
- Alternative API documentation: `http://127.0.0.1:8000/redoc`

### 3. Set up the frontend

Open a **second terminal** from the project root:

```bash
cd frontend
npm install
npm run dev
```

Vite will print the local development URL in the terminal. Open that URL in your browser (commonly `http://localhost:5173`).

Ensure the frontend's API base URL points to the backend address. Use the environment variable name or configuration already implemented in your frontend; do not place the WeatherAPI secret key in the frontend.

## 🔑 Environment Variables

| Variable | Purpose | Example |
|---|---|---|
| `WEATHERAPI_KEY` | Authenticates requests to WeatherAPI | `your_api_key` |
| `MODEL_PATH` | Optional path to the trained Joblib model | `models/crop_model.joblib` |

The frontend may also need a public backend API URL for local development and production. Configure it using the variable name expected by your frontend code. Public frontend variables must never contain private API keys.

## 🧪 Run Tests

From the backend directory, activate the virtual environment and run:

```bash
pytest
```

To check installed dependency consistency, you can also run:

```bash
pip check
```

## 🌦️ Weather API

CropWise uses **WeatherAPI** for current weather information. Add your API key to the backend environment as `WEATHERAPI_KEY`.

Weather data depends on the external provider, network availability, API limits, and the accuracy of the location supplied. The crop prediction model itself uses the seven model features listed above; weather retrieval and model prediction are separate backend responsibilities unless your application explicitly combines them.

## 🚀 Deployment

The frontend and backend can be deployed separately. For example, the React/Vite frontend can be hosted on Vercel, while the FastAPI backend can be deployed to a Python-compatible hosting service.

Before deploying:

1. Deploy the FastAPI backend and confirm that its health or API documentation endpoint is reachable.
2. Set `WEATHERAPI_KEY` and `MODEL_PATH` in the backend host's environment settings.
3. Ensure `crop_model.joblib` is included in the backend deployment or is available at the configured model path.
4. Update the frontend's API base URL to the deployed backend URL.
5. Add the exact frontend production origin to the backend CORS allowlist.
6. Add all required environment variables to the frontend hosting settings and redeploy.
7. Test both prediction and weather functionality on the deployed website.

Do not use `localhost` or `127.0.0.1` as the production backend URL in the deployed frontend. Those addresses refer to the visitor's own device.

## 🛡️ Limitations

- Prediction quality depends on the dataset, feature quality, and similarity between training data and real-world conditions.
- A high evaluation accuracy does not guarantee successful crop yield or profitability.
- WeatherAPI availability and returned data may vary by location, subscription plan, and network conditions.
- Soil test results and environmental measurements should use the units and conventions expected by the model.
- Farmers should consider local climate, soil conditions, irrigation, seasonality, market demand, and advice from qualified agricultural experts before making planting decisions.

## 🤝 Contributing

Contributions, bug reports, and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`.
3. Commit your changes: `git commit -m "Add: your feature"`.
4. Push the branch: `git push origin feature/your-feature-name`.
5. Open a Pull Request describing your changes.

## 👥 Team

Developed by a four-member team for **Doomsnight 2026 – GDG on Campus, NSEC**.

| Team member | Role | Responsibilities |
|---|---|---|
| **Maynak Das** | Machine Learning Engineer | Prepared and explored the crop recommendation dataset, handled data preprocessing, trained and evaluated the Random Forest model, and worked on generating crop predictions and top recommendations. |
| **Nitai Das** | Backend Developer | Developed the FastAPI backend, created and maintained REST API endpoints, integrated the trained ML model, implemented request validation, connected the WeatherAPI service, and worked on backend testing and deployment configuration. |
| **Chandrangshu Das** | Frontend Developer | Built the React and Vite user interface, developed the dashboard and input forms, integrated frontend requests with backend APIs, and displayed crop recommendations and weather information. |
| **Sayantan Paul** | Data Analyst & Research / Documentation | Supported dataset and result analysis, researched project requirements and agricultural context, helped validate sample scenarios, and prepared project documentation, presentation material, and the hackathon demo. |
