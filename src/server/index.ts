import express, { Request, Response } from 'express';
import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

interface SmartContractData {
  contractAddress: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
  totalSupplyRaw: string;
  network: string;
  timestamp: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data?: SmartContractData;
  error?: string;
}

// Initialize provider
const provider = new ethers.JsonRpcProvider(
  process.env.RPC_URL
);

// USDC Contract ABI
const USDC_ABI = [
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)"
] as const;

// USDC Contract Address on Ethereum
const USDC_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

app.get('/IlieRazvanApiTest', async (_req: Request, res: Response<ApiResponse>) => {
  try {
    console.log('🚀 Starting smart contract integration test...');
    
    const usdcContract = new ethers.Contract(USDC_ADDRESS, USDC_ABI, provider);
    
    console.log('Fetching data from USDC contract...');

    // USDC functions 
    const totalSupplyFn = usdcContract.getFunction('totalSupply'); 
    const symbolFn = usdcContract.getFunction('symbol'); 
    const decimalFn = usdcContract.getFunction('decimals'); 
    
    const [totalSupply, symbol, decimals] = await Promise.all([
      totalSupplyFn(),  
      symbolFn(), 
      decimalFn()
    ]);
    
    // Format the data
    const contractData: SmartContractData = {
      contractAddress: USDC_ADDRESS,
      symbol: symbol as string,
      decimals: Number(decimals),
      totalSupply: ethers.formatUnits(totalSupply, decimals),
      totalSupplyRaw: totalSupply.toString(),
      network: 'Ethereum Mainnet',
      timestamp: new Date().toISOString()
    };
    
    console.log('Smart Contract Data Retrieved:');
    console.log('Contract Address:', contractData.contractAddress);
    console.log('Token Symbol:', contractData.symbol);
    console.log('Decimals:', contractData.decimals);
    console.log('Total Supply:', contractData.totalSupply);
    console.log('Timestamp:', contractData.timestamp);
    console.log('-----------------------------------');
    
    // Return response
    res.json({
      success: true,
      message: 'Smart contract integration successful',
      data: contractData
    });
    
  } catch (error) {
    console.error('Error fetching smart contract data:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch smart contract data',
      error: errorMessage
    });
  }
});

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'Server is running', 
    timestamp: new Date().toISOString() 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Test endpoint: http://localhost:${PORT}/IlieRazvanApiTest`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

export default app;