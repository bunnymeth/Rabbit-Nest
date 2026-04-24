import React, { useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card } from '@/components/ui/card';
import { Activity, Zap, TrendingUp } from 'lucide-react';

interface VolumeData {
  time: string;
  volume: number;
  buyVolume: number;
  sellVolume: number;
}

interface ChipDistribution {
  category: string;
  percentage: number;
  color: string;
}

interface MarketMicrostructureProps {
  symbol?: string;
}

const generateMockVolumeData = (): VolumeData[] => {
  const times = ['09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '13:00', '13:30', '14:00', '14:30'];
  return times.map((time, index) => ({
    time,
    volume: Math.floor(Math.random() * 5000000) + 1000000,
    buyVolume: Math.floor(Math.random() * 3000000) + 500000,
    sellVolume: Math.floor(Math.random() * 3000000) + 500000,
  }));
};

const generateMockChipData = (): ChipDistribution[] => [
  { category: '主力籌碼', percentage: 35, color: '#ef4444' },
  { category: '法人持股', percentage: 28, color: '#f97316' },
  { category: '散戶持股', percentage: 22, color: '#eab308' },
  { category: '其他機構', percentage: 15, color: '#3b82f6' },
];

export const MarketMicrostructure: React.FC<MarketMicrostructureProps> = ({ symbol = '2330' }) => {
  const [volumeData] = useState<VolumeData[]>(generateMockVolumeData());
  const [chipData] = useState<ChipDistribution[]>(generateMockChipData());

  // 計算市場統計
  const totalVolume = volumeData.reduce((sum, d) => sum + d.volume, 0);
  const totalBuyVolume = volumeData.reduce((sum, d) => sum + d.buyVolume, 0);
  const totalSellVolume = volumeData.reduce((sum, d) => sum + d.sellVolume, 0);
  const buyPressure = ((totalBuyVolume / (totalBuyVolume + totalSellVolume)) * 100).toFixed(2);

  return (
    <div className="space-y-6">
      {/* 標題 */}
      <div className="flex items-center gap-3">
        <Zap className="text-yellow-500" size={24} />
        <h2 className="text-2xl font-bold text-gray-800">市場微觀結構分析 - {symbol}</h2>
      </div>

      {/* 統計卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600">總成交量</div>
              <div className="text-2xl font-bold text-blue-600">
                {(totalVolume / 1000000).toFixed(2)}M
              </div>
            </div>
            <Activity className="text-blue-500" size={32} />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-red-50 to-red-100 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600">買入成交量</div>
              <div className="text-2xl font-bold text-red-600">
                {(totalBuyVolume / 1000000).toFixed(2)}M
              </div>
            </div>
            <TrendingUp className="text-red-500" size={32} />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600">賣出成交量</div>
              <div className="text-2xl font-bold text-green-600">
                {(totalSellVolume / 1000000).toFixed(2)}M
              </div>
            </div>
            <TrendingUp className="text-green-500 transform rotate-180" size={32} />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600">買入力道</div>
              <div className="text-2xl font-bold text-purple-600">
                {buyPressure}%
              </div>
            </div>
            <Zap className="text-purple-500" size={32} />
          </div>
        </Card>
      </div>

      {/* 成交量圖表 */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">成交量趨勢</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={volumeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip 
              formatter={(value: any) => `${(value / 1000000).toFixed(2)}M`}
              contentStyle={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db' }}
            />
            <Legend />
            <Bar dataKey="buyVolume" fill="#ef4444" name="買入" />
            <Bar dataKey="sellVolume" fill="#10b981" name="賣出" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* 籌碼分佈 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 圓餅圖 */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">籌碼分佈</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chipData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ category, percentage }) => `${category} ${percentage}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="percentage"
              >
                {chipData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* 籌碼詳情表 */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">籌碼持股詳情</h3>
          <div className="space-y-4">
            {chipData.map((chip, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: chip.color }}
                  />
                  <span className="font-medium text-gray-700">{chip.category}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${chip.percentage}%`,
                        backgroundColor: chip.color,
                      }}
                    />
                  </div>
                  <span className="font-bold text-gray-800 w-12 text-right">
                    {chip.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 買賣力道分析 */}
      <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50">
        <h3 className="text-lg font-bold text-gray-800 mb-4">買賣力道分析</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-sm text-gray-600 mb-2">主力買進力道</div>
            <div className="text-4xl font-bold text-red-600">68%</div>
            <div className="text-xs text-gray-500 mt-2">強勢買進</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600 mb-2">法人淨買</div>
            <div className="text-4xl font-bold text-blue-600">+2.5M</div>
            <div className="text-xs text-gray-500 mt-2">持續布局</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600 mb-2">散戶情緒指數</div>
            <div className="text-4xl font-bold text-yellow-600">72</div>
            <div className="text-xs text-gray-500 mt-2">樂觀情緒</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MarketMicrostructure;
