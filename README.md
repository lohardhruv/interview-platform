# Live Interview AI
![a6d97ad2-e696-4349-991d-42db7c8a9082](https://github.com/user-attachments/assets/22ea43c4-52bb-4ef3-b9b9-a6585308be2e)

## Introduction
This is a live interview AI model that can take part in interviews in your place.
It is a simple chatbot that can answer questions related to your resume, ask questions to the interviewer in your behalf and save them for later use. 

It's powered by Google Gemini 2.0 Flash and uses your own avatar model from Ready Player Me.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root directory with the following variables:
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   AZURE_SPEECH_KEY=your_azure_speech_key_here
   AZURE_SPEECH_REGION=your_azure_speech_region_here
   ```

3. Get your Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

4. Run the development server:
   ```bash
   npm run dev
   ```

## License

This project is licensed under the Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0) License for non-commercial use.

For commercial use, please contact me at [contact@juledz.com] to obtain a commercial license.
