import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- TYPE DEFINITIONS ---
interface ProductionData {
  pressNo: string;
  recordDate: string;
  delivTime: string;
  jobName: string;
  custName: string;
  memo: string;
  orderNo: string;
  jobNo: string;
  sheetSizeLate: number;
  sheetSizeCirc: number;
  impPre: number;
  schSheet: number;
  passedSheet: number;
  goodSheet: number;
  wasteSheet: number;
}

// --- HELPER & UI COMPONENTS ---

const InfoField = ({ label, value, className = '' }: { label: string; value: string | number; className?: string; }) => (
    <div className={`flex items-stretch ${className}`}>
        <label className={`bg-blue-800 text-white text-lg font-bold px-2 py-2 text-center flex-shrink-0 w-2/5 flex items-center justify-center`}>{label}</label>
        <div className="bg-yellow-100 text-black font-mono text-xl flex-grow px-2 py-2 border-2 border-gray-400 flex items-center">{value}</div>
    </div>
);

const ControlButton = ({ label, onClick, className = '' }: { label: string, onClick: () => void, className?: string }) => (
    <button onClick={onClick} className={`w-full py-3 text-xl font-bold text-white border-2 border-gray-400 shadow-md transition-all duration-200 ${className}`}>
        {label}
    </button>
);

const MitsubishiLogo = () => (
    <div className="flex space-x-1">
        <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-b-[18px] border-l-transparent border-r-transparent border-b-red-600 transform rotate-[-30deg] translate-x-1"></div>
        <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-b-[18px] border-l-transparent border-r-transparent border-b-red-600 transform rotate-[30deg] translate-x-[-1px]"></div>
        <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-red-600 transform translate-y-1"></div>
    </div>
);

const initialData: ProductionData = {
    pressNo: '1120',
    recordDate: '',
    delivTime: '7/3/2025 12:31',
    jobName: 'USHODAYA-200gms DOSA MIX',
    custName: 'PREMIER PACKAGING',
    memo: '',
    orderNo: '054',
    jobNo: '1945',
    sheetSizeLate: 635,
    sheetSizeCirc: 433,
    impPre: 0.30,
    schSheet: 1450,
    passedSheet: 0,
    goodSheet: 0,
    wasteSheet: 0,
};

const orderList = ['067', '066', '065', '064', '0634', '063', '2178', '062', '061', '060', '059', '058', '057', '056', '055', '054', '053', '052', '051'];

// --- MAIN APP COMPONENT ---
const App: React.FC = () => {
    const [data, setData] = useState<ProductionData>(initialData);
    const [isRunning, setIsRunning] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [productTime, setProductTime] = useState({ start: '--/--/---- --:--', end: '--/--/---- --:--' });
    const [simulationSpeed, setSimulationSpeed] = useState(1500);
    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const stopSimulation = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setData(prevData => {
                    const passedIncrement = Math.floor(Math.random() * 5) + 1;
                    const goodIncrement = Math.floor(passedIncrement * 0.95);
                    const wasteIncrement = passedIncrement - goodIncrement;
                    
                    if (prevData.passedSheet + passedIncrement >= prevData.schSheet) {
                         setIsRunning(false);
                         setProductTime(prev => ({...prev, end: new Date().toLocaleString()}));
                         stopSimulation();
                         const finalGood = prevData.schSheet - (prevData.wasteSheet + wasteIncrement);
                         return {...prevData, passedSheet: prevData.schSheet, goodSheet: finalGood < 0 ? 0 : finalGood, wasteSheet: prevData.wasteSheet + wasteIncrement };
                    }

                    return {
                        ...prevData,
                        passedSheet: prevData.passedSheet + passedIncrement,
                        goodSheet: prevData.goodSheet + goodIncrement,
                        wasteSheet: prevData.wasteSheet + wasteIncrement,
                    };
                });
            }, simulationSpeed);
        } else {
            stopSimulation();
        }

        return () => stopSimulation();
    }, [isRunning, stopSimulation, simulationSpeed]);
    
    const formatDate = (date: Date) => date.toLocaleString();

    const handleStart = () => {
        if (isRunning) return;
        // Reset counters but keep configuration
        setData(prev => ({...initialData, recordDate: prev.recordDate}));
        setProductTime({ start: '--/--/---- --:--', end: '--/--/---- --:--' });
        
        setTimeout(() => {
            setIsRunning(true);
            const now = new Date();
            setData(prev => ({...prev, recordDate: formatDate(now)}));
            setProductTime({ start: formatDate(now), end: '--/--/---- --:--' });
        }, 100)
    };

    const handleEnd = () => {
        if (!isRunning) return;
        setIsRunning(false);
        setProductTime(prev => ({...prev, end: formatDate(new Date())}));
    };

    const handleReset = () => {
        setIsRunning(false);
        setData(initialData);
        setProductTime({ start: '--/--/---- --:--', end: '--/--/---- --:--' });
    };

    return (
        <div className="h-screen bg-gray-900 flex flex-col p-2 font-sans antialiased">
            <div className="w-full h-full bg-gray-300 border-4 border-gray-500 shadow-2xl flex flex-col">
                {/* Header */}
                <header className="bg-blue-700 text-white flex items-center justify-between p-2 border-b-4 border-gray-400 flex-shrink-0">
                    <div className="flex items-center space-x-3">
                        <MitsubishiLogo />
                        <h1 className="text-3xl font-bold tracking-wider">RESULT OF PRODUCTION</h1>
                    </div>
                    <div className="bg-black bg-opacity-50 px-3 py-1 font-mono text-xl rounded-sm">
                        {currentTime.toLocaleDateString()} {currentTime.toLocaleTimeString()}
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex flex-grow overflow-hidden">
                    {/* Left Order Sidebar */}
                    <aside className="bg-gray-400 w-24 flex-shrink-0 border-r-4 border-gray-500 overflow-y-auto">
                        <div className="bg-blue-800 text-white text-center py-2 font-bold text-xl sticky top-0">ORDER</div>
                        <ul className="text-center font-mono text-lg">
                            {orderList.map(order => (
                                <li key={order} className={`py-1 border-b border-gray-500 ${order === data.orderNo ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>
                                    {order}
                                </li>
                            ))}
                        </ul>
                    </aside>

                    {/* Center Panel */}
                    <div className="flex-grow p-2 space-y-2 flex flex-col">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            <InfoField label="PRESS No." value={data.pressNo} />
                            <InfoField label="RECORD DATE" value={data.recordDate || '--/--/---- --:--'} />
                            <InfoField label="DELIV. TIME" value={data.delivTime} />
                            <div />
                            <InfoField label="JOB NAME" value={data.jobName} className="col-span-2" />
                            <InfoField label="CUST. NAME" value={data.custName} className="col-span-2" />
                            <InfoField label="MEMO" value={data.memo || '---'} className="col-span-2" />
                        </div>

                        <div className="bg-blue-900 bg-opacity-50 p-2 border-2 border-gray-400 grid grid-cols-2 gap-x-4 gap-y-2 flex-grow">
                            <div className="space-y-2 flex flex-col">
                                <InfoField label="ORDER No." value={data.orderNo} />
                                <InfoField label="JOB No." value={data.jobNo} />
                                <div className="flex items-stretch">
                                    <label className="bg-blue-800 text-white text-lg font-bold w-2/5 px-2 py-2 text-center flex-shrink-0 flex items-center justify-center">SHEET SIZE</label>
                                    <div className="flex items-center justify-around bg-yellow-100 text-black font-mono text-xl flex-grow p-2 border-2 border-gray-400">
                                        <span>{data.sheetSizeLate} <span className="text-base">mm</span></span>
                                        <span className="font-bold text-gray-600">X</span>
                                        <span>{data.sheetSizeCirc} <span className="text-base">mm</span></span>
                                    </div>
                                </div>
                                <InfoField label="IMAGE RATIO" value="NON" />
                                
                                <div className="flex items-stretch flex-grow">
                                    <div className="bg-blue-800 text-white text-lg font-bold w-2/5 px-2 py-2 text-center flex flex-col justify-center items-center flex-shrink-0">
                                        <div>COLOR</div>
                                    </div>
                                     <div className="flex-grow bg-blue-800 p-1 flex justify-around items-end gap-1">
                                        <div className="flex-1 flex flex-col items-center space-y-1"><div className="text-white font-bold text-sm">1C</div><div className="bg-yellow-100 text-black text-center py-1 font-mono text-lg w-full">S1</div></div>
                                        <div className="flex-1 flex flex-col items-center space-y-1"><div className="text-white font-bold text-sm">2C</div><div className="bg-yellow-100 text-black text-center py-1 font-mono text-lg w-full">K</div></div>
                                        <div className="flex-1 flex flex-col items-center space-y-1"><div className="text-white font-bold text-sm">3C</div><div className="bg-yellow-100 text-black text-center py-1 font-mono text-lg w-full">C</div></div>
                                        <div className="flex-1 flex flex-col items-center space-y-1"><div className="text-white font-bold text-sm">4C</div><div className="bg-yellow-100 text-black text-center py-1 font-mono text-lg w-full">M</div><div className="bg-yellow-100 text-black text-center py-1 font-mono text-lg w-full mt-1">H</div></div>
                                        <div className="flex-1 flex flex-col items-center space-y-1"><div className="text-white font-bold text-sm">5C</div><div className="bg-yellow-100 text-black text-center py-1 font-mono text-lg w-full">Y</div><div className="bg-yellow-100 text-black text-center py-1 font-mono text-lg w-full mt-1">Y</div></div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <InfoField label="REPEAT ORDER No." value="NEW" />
                                <InfoField label="REPEAT JOB No." value="NEW" />
                                <InfoField label="IMP. PRE." value={`${data.impPre.toFixed(2)} mm`} />
                            </div>
                        </div>

                        <div className="flex items-stretch">
                            <label className="bg-blue-800 text-white text-lg font-bold w-1/4 px-2 py-2 text-center flex-shrink-0 flex items-center justify-center">PRODUCT. TIME</label>
                            <div className="flex items-center justify-around bg-yellow-100 text-black font-mono text-xl flex-grow p-2 border-2 border-gray-400">
                                <span>{productTime.start}</span>
                                <span className="font-bold text-2xl text-blue-800">&rarr;</span>
                                <span>{productTime.end}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Control Panel */}
                    <aside className="bg-gray-400 w-1/3 max-w-sm flex-shrink-0 border-l-4 border-gray-500 p-2 flex flex-col justify-between">
                        <div className="space-y-2">
                            <InfoField label="SCH. SHEET" value={data.schSheet} />
                            <InfoField label="PASSED SHEET" value={data.passedSheet} />
                            <InfoField label="GOOD SHEET" value={data.goodSheet} />
                            <InfoField label="WASTE SHEET" value={data.wasteSheet} />
                        </div>
                        
                        <div className="space-y-3">
                            <div>
                                <label htmlFor="speed-slider" className="block text-center font-bold text-lg mb-1 text-gray-800">SIMULATION SPEED</label>
                                <input 
                                    id="speed-slider"
                                    type="range" 
                                    min="50" 
                                    max="3000" 
                                    step="50"
                                    value={3050 - simulationSpeed}
                                    onChange={(e) => setSimulationSpeed(3050 - parseInt(e.target.value))}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-base font-mono text-gray-800 px-1">
                                    <span>FAST</span>
                                    <span>SLOW</span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <ControlButton label="START" onClick={handleStart} className="bg-green-600 hover:bg-green-700" />
                                <ControlButton label="END" onClick={handleEnd} className="bg-red-600 hover:bg-red-700" />
                                <ControlButton label="RESET" onClick={handleReset} className="bg-yellow-500 hover:bg-yellow-600 text-black" />
                            </div>
                        </div>
                    </aside>
                </main>
            </div>
        </div>
    );
};

export default App;
