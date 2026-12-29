import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {figureCss} from './utils/figurePalette';
import './index.css';

const figureStyle = document.createElement('style');
figureStyle.textContent = figureCss('.dark');
document.head.appendChild(figureStyle);

createRoot(document.getElementById('root')!).render(<App />);
