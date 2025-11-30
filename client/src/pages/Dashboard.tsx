import { useState, useEffect, useRef } from 'react';
import RealAISMap from '@/components/RealAISMap';
import FoulingDashboard from '@/components/FoulingDashboard';
import { mockShips, mockFouling } from '@/lib/mockData';

export default function Dashboard() {
  const [selectedShip, setSelectedShip] = useState<{ id: number; name: string; foulingIndex: number } | null>(null);
  const [ships, setShips] = useState<any[]>([]);
  const hasInitialized = useRef(false);

  // Inicializar com dados reais do mockData (21 navios)
  useEffect(() => {
    if (!hasInitialized.current && mockShips && mockShips.length > 0) {
      console.log('Carregando navios reais:', mockShips.length);
      setShips(mockShips);
      
      // Selecionar primeiro navio com seus dados de fouling
      const firstShip = mockShips[0];
      const foulingData = mockFouling[firstShip.id as keyof typeof mockFouling];
      
      setSelectedShip({
        id: firstShip.id,
        name: firstShip.name,
        foulingIndex: foulingData?.foulingIndex || 0,
      });
      
      hasInitialized.current = true;
    }
  }, []);

  // Handler para quando usuário clica em um navio no mapa
  const handleShipSelect = (ship: any) => {
    console.log('🎯 handleShipSelect chamado com:', ship.name, 'ID:', ship.id);
    const foulingData = mockFouling[ship.id as keyof typeof mockFouling];
    console.log('📊 Fouling data:', foulingData);
    
    setSelectedShip({
      id: ship.id,
      name: ship.name,
      foulingIndex: foulingData?.foulingIndex || 0,
    });
    console.log('✅ selectedShip atualizado');
  };

  return (
    <div className="w-full h-screen bg-background flex flex-col overflow-hidden">
      {/* Mapa ocupa 55% da altura */}
      <div className="h-[55%] w-full overflow-hidden border-b-4 border-yellow-400">
        <RealAISMap onShipSelect={handleShipSelect} ships={ships} />
      </div>
      
      {/* Dashboard ocupa 45% da altura e é scrollável */}
      <div className="h-[45%] w-full overflow-y-auto bg-background">
        {selectedShip && (
          <FoulingDashboard 
            shipId={selectedShip.id}
            shipName={selectedShip.name}
            foulingIndex={selectedShip.foulingIndex}
          />
        )}
      </div>
    </div>
  );
}
