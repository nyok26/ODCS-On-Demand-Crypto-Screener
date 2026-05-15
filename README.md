# On-Demand Crypto Screener

A real-time cryptocurrency screening application that analyzes multiple crypto trading pairs using technical indicators to identify scalping opportunities on the Binance exchange.

## Project Overview

This application combines a **Python FastAPI backend** with a **React TypeScript frontend** to provide a comprehensive crypto market analysis tool. It continuously scans cryptocurrency symbols, applies technical analysis indicators (EMA, RSI, ATR, Volume Analysis), and identifies trading signals based on a scalping strategy.

### Key Features

- 🔍 **Real-time Market Scanning**: Fetch and analyze multiple crypto trading pairs from Binance
- 📊 **Technical Analysis**: Uses EMA (20-period), RSI (14-period), ATR (14-period), and Volume Anomaly detection
- 🎯 **Scalping Strategy**: Identifies short-term trading opportunities with automated risk/reward calculations
- 📈 **Interactive Charts**: Visualizes candlestick data with Lightweight Charts library
- 🎨 **Modern UI**: Built with React, TypeScript, and Tailwind CSS
- ⚡ **Fast Development**: Powered by Vite for instant hot module replacement

## Project Structure

```
on-demand-screener/
├── backend/                 # Python FastAPI server
│   ├── main.py             # FastAPI app entry point
│   ├── engine.py           # Technical analysis engine
│   ├── generate_symbols.py # Symbol data generator
│   ├── symbols.json        # List of crypto symbols to screen
│   └── requirements.txt    # Python dependencies
├── frontend/               # React + TypeScript application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   ├── hooks/          # Custom React hooks
│   │   ├── types/          # TypeScript type definitions
│   │   ├── utils/          # Utility functions
│   │   ├── config/         # Configuration files
│   │   ├── App.tsx         # Main App component
│   │   └── main.tsx        # React entry point
│   ├── package.json        # Node dependencies
│   ├── vite.config.ts      # Vite configuration
│   ├── tailwind.config.js  # Tailwind CSS config
│   └── tsconfig.json       # TypeScript configuration
└── README.md               # This file
```

## Prerequisites

Before running this project, ensure you have the following installed:

### System Requirements
- **Python 3.8+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** and **npm 9+** - [Download Node.js](https://nodejs.org/)
- **Git** (optional, for cloning the repository)

### Verify Installations
```bash
# Check Python version
python --version

# Check Node.js and npm versions
node --version
npm --version
```

## Setup Instructions

### 1. Clone or Navigate to the Project

```bash
cd on-demand-screener
```

### 2. Backend Setup

#### Step 1: Navigate to Backend Directory
```bash
cd backend
```

#### Step 2: Create a Python Virtual Environment
```bash
# On Windows
python -m venv venv

# Activate virtual environment
venv\Scripts\activate
```

#### Step 3: Install Python Dependencies
```bash
pip install -r requirements.txt
```

> **Note**: If `requirements.txt` doesn't exist, you'll need to install dependencies manually:
> ```bash
> pip install fastapi uvicorn ccxt pandas ta
> ```

#### Step 4: Configure Symbols (Optional)
The `symbols.json` file contains the list of crypto pairs to screen. Default pairs include:
- BTC/USDT (Bitcoin)
- ETH/USDT (Ethereum)
- SOL/USDT (Solana)
- RENDER/USDT (Render Network)

You can modify `symbols.json` to add/remove trading pairs:
```json
{
  "symbols": [
    "BTC/USDT",
    "ETH/USDT",
    "BNB/USDT"
  ]
}
```

#### Step 5: Start the Backend Server
```bash
uvicorn main:app --reload
```

The backend API will be available at `http://localhost:8000`

**API Endpoints:**
- `GET /` - Health check
- `GET /api/scan` - Scan all symbols and return analysis results
- `GET /api/klines?symbol=BTC/USDT&timeframe=1h&limit=100` - Fetch OHLCV data for a specific symbol

### 3. Frontend Setup

#### Step 1: Navigate to Frontend Directory
```bash
# From project root
cd frontend
```

#### Step 2: Install Node Dependencies
```bash
npm install
```

#### Step 3: Start the Development Server
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (default Vite port)

## Running the Complete Project

### Quick Start (Open 2 Terminals)

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\activate  # Windows
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Then open your browser and navigate to:
```
http://localhost:5173
```

## Available Scripts

### Backend
```bash
# Run development server with auto-reload
uvicorn main:app --reload

# Run production server
uvicorn main:app

# Generate or update symbols list
python generate_symbols.py
```

### Frontend
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Lint code for errors and style issues
npm lint
```

## Technical Stack

### Backend
- **Framework**: FastAPI - Modern Python web framework
- **Server**: Uvicorn - ASGI server
- **Exchange API**: CCXT - Cryptocurrency exchange library
- **Data Processing**: pandas - Data analysis library
- **Technical Analysis**: ta (Technical Analysis Library) - Indicators (EMA, RSI, ATR)

### Frontend
- **UI Framework**: React 19 with TypeScript
- **Build Tool**: Vite - Next-gen frontend build tool
- **Styling**: Tailwind CSS - Utility-first CSS framework
- **Charts**: Lightweight Charts - Professional charting library
- **HTTP Client**: Axios - Promise-based HTTP client
- **Icons**: Lucide React - Icon library

## Configuration

### API Connection (Frontend)
The frontend connects to the backend via Axios. Update the API base URL in [src/services/api.ts](frontend/src/services/api.ts) if needed:

```typescript
const API_BASE_URL = 'http://localhost:8000';
```

### Trading Strategy Parameters (Backend)
The scalping strategy is configured in [backend/engine.py](backend/engine.py). Key parameters:

- **EMA Period**: 20 bars
- **RSI Period**: 14 bars
- **RSI Range**: 50-78 (neutral to overbought)
- **Volume Multiplier**: 1.3x minimum (130% of 5-candle average)
- **Risk/Reward Ratio**: 1:2 (1.5 ATR stop loss, 3 ATR take profit)
- **Timeframe**: 5 minutes (for scalping)

Modify these values in `engine.py` to adjust the screening strategy.

## Troubleshooting

### Backend Issues

**Port 8000 already in use:**
```bash
# Use a different port
uvicorn main:app --reload --port 8001
```

**Module not found errors:**
```bash
# Ensure virtual environment is activated and dependencies are installed
pip install -r requirements.txt
```

**CORS errors:**
The backend is configured to accept requests from all origins (`allow_origins=["*"]`). This is safe for local development but should be restricted in production.

### Frontend Issues

**Port 5173 already in use:**
```bash
# Vite will automatically use the next available port
npm run dev
```

**Dependencies issues:**
```bash
# Clear cache and reinstall
rm -r node_modules
npm install
```

## Development Workflow

1. **Backend Development**: Uvicorn automatically reloads when you modify Python files
2. **Frontend Development**: Vite provides hot module replacement for instant updates
3. **Testing API**: Use the browser's Network tab or tools like Postman to test backend endpoints

## Production Deployment

### Backend
```bash
# Build for production (no reload)
uvicorn main:app

# Or use a production ASGI server (e.g., Gunicorn)
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

### Frontend
```bash
# Build optimized production bundle
npm run build

# Output will be in the 'dist/' directory
# Deploy this folder to your hosting service
```

## Contributing

Feel free to fork, modify, and enhance this project. Areas for improvement:
- Add more technical indicators
- Implement additional trading strategies
- Add user authentication
- Create database for historical data
- Deploy to cloud services (AWS, Azure, GCP)

## License

This project is open source and available for personal and educational use.

## Disclaimer

This tool is for educational and research purposes only. Cryptocurrency trading involves significant risk. Always conduct thorough research and consult with financial advisors before making trading decisions. Past performance is not indicative of future results.

## Support

For issues, questions, or suggestions, please open an issue in the repository or contact the development team.

---

**Last Updated**: May 2026
**Version**: 1.0.0
