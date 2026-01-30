# FNPRO LTD - Ethereum Dashboard

## Overview
This is a React-based Ethereum balance verification dashboard for FNPRO LTD. It allows authorized traders to check wallet balances and interact with smart contracts on the Ethereum blockchain.

## Tech Stack
- **Frontend**: React 18 with Create React App
- **Styling**: Tailwind CSS 3.3
- **Icons**: Lucide React

## Project Structure
```
/
├── public/
│   └── index.html          # Main HTML template
├── src/
│   ├── App.js              # Main App component
│   ├── ethereum-dashboard.jsx  # Main dashboard component
│   ├── index.js            # React entry point
│   └── index.css           # Tailwind CSS imports
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind configuration
└── postcss.config.js       # PostCSS configuration
```

## Running the Application
The application runs on port 5000 using Create React App's development server:
```bash
npm start
```

## Environment Variables
The app uses the following environment variables (optional):
- `REACT_APP_ALLOWED_ADDRESSES` - Comma-separated list of authorized Ethereum addresses
- `REACT_APP_REQUIRED_BALANCE` - Minimum required ETH balance (default: 0.0678876660954317)
- `REACT_APP_CONTRACT_BALANCE` - Contract balance to display (default: 0.0678876660954317)

## Features
- Ethereum address validation
- Real-time balance checking via Etherscan API
- Contract initiation for authorized wallets
- Claim functionality for eligible users
- Responsive design with animated UI

## Recent Changes
- Initial import and setup for Replit environment (January 30, 2026)
