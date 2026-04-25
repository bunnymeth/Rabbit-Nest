import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

export function ComplianceDisclaimer() {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    investment: false,
    dataSource: false,
    risks: false,
    disclaimer: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="space-y-3 bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg border-l-4 border-yellow-500">
      {/* 主要警告橫幅 */}
      <div className="flex items-start gap-3 bg-yellow-100 p-3 rounded-lg">
        <AlertCircle className="text-yellow-700 flex-shrink-0 mt-0.5" size={20} />
        <div className="text-sm">
          <p className="font-semibold text-yellow-900">⚠️ 重要聲明</p>
          <p className="text-yellow-800 text-xs mt-1">
            本平台提供的信息和分析僅供參考，不構成投資建議。投資涉及風險，請自行承擔責任。
          </p>
        </div>
      </div>

      {/* 可展開的聲明部分 */}
      <div className="space-y-2">
        {/* 非投資建議聲明 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => toggleSection("investment")}
            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
          >
            <span className="font-semibold text-gray-800 text-sm">📋 非投資建議聲明</span>
            {expandedSections.investment ? (
              <ChevronUp size={18} className="text-gray-600" />
            ) : (
              <ChevronDown size={18} className="text-gray-600" />
            )}
          </button>
          {expandedSections.investment && (
            <div className="px-3 pb-3 text-xs text-gray-700 space-y-2 border-t border-gray-100">
              <p>
                本平台提供的所有信息、分析、評論和建議（統稱「內容」）僅供教育和信息目的。
              </p>
              <p>
                <strong>本內容不構成投資建議、買賣建議或任何金融建議。</strong>
              </p>
              <p>
                任何人不應基於本平台的內容進行投資決策。投資決策應基於您自己的分析、風險承受能力和財務目標。
              </p>
              <p>
                建議您在進行任何投資前，諮詢持證的財務顧問或投資專業人士。
              </p>
            </div>
          )}
        </div>

        {/* 數據來源聲明 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => toggleSection("dataSource")}
            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
          >
            <span className="font-semibold text-gray-800 text-sm">📊 數據來源與準確性</span>
            {expandedSections.dataSource ? (
              <ChevronUp size={18} className="text-gray-600" />
            ) : (
              <ChevronDown size={18} className="text-gray-600" />
            )}
          </button>
          {expandedSections.dataSource && (
            <div className="px-3 pb-3 text-xs text-gray-700 space-y-2 border-t border-gray-100">
              <p>
                <strong>當前狀態：</strong> 本平台當前使用<strong>模擬數據</strong>用於演示和測試目的。
              </p>
              <p>
                <strong>數據延遲：</strong> 即使使用真實數據，也可能存在延遲（通常 15-20 分鐘）。
              </p>
              <p>
                <strong>準確性保證：</strong> 雖然我們努力確保數據準確，但不保證數據的完全準確性、及時性或完整性。
              </p>
              <p>
                <strong>免責聲明：</strong> 本平台對因依賴本平台數據而導致的任何損失或損害不承擔責任。
              </p>
            </div>
          )}
        </div>

        {/* 風險提示 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => toggleSection("risks")}
            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
          >
            <span className="font-semibold text-gray-800 text-sm">⚠️ 風險提示</span>
            {expandedSections.risks ? (
              <ChevronUp size={18} className="text-gray-600" />
            ) : (
              <ChevronDown size={18} className="text-gray-600" />
            )}
          </button>
          {expandedSections.risks && (
            <div className="px-3 pb-3 text-xs text-gray-700 space-y-2 border-t border-gray-100">
              <p>
                <strong>市場風險：</strong> 股票市場存在重大風險，包括本金損失的可能性。過去的表現不代表未來結果。
              </p>
              <p>
                <strong>技術指標風險：</strong> 技術分析和交易信號並非完全準確，可能導致虧損。
              </p>
              <p>
                <strong>流動性風險：</strong> 某些股票可能缺乏流動性，導致難以按期望價格買賣。
              </p>
              <p>
                <strong>系統風險：</strong> 本平台可能存在技術故障或中斷，影響交易執行。
              </p>
              <p>
                <strong>槓桿風險：</strong> 使用槓桿進行交易可能導致損失超過初始投資。
              </p>
            </div>
          )}
        </div>

        {/* 完整免責聲明 */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => toggleSection("disclaimer")}
            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
          >
            <span className="font-semibold text-gray-800 text-sm">📜 完整免責聲明</span>
            {expandedSections.disclaimer ? (
              <ChevronUp size={18} className="text-gray-600" />
            ) : (
              <ChevronDown size={18} className="text-gray-600" />
            )}
          </button>
          {expandedSections.disclaimer && (
            <div className="px-3 pb-3 text-xs text-gray-700 space-y-2 border-t border-gray-100">
              <p>
                本平台及其所有內容「按現狀」提供，不提供任何明示或暗示的保證。
              </p>
              <p>
                本平台對以下情況不承擔責任：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>基於本平台內容的任何投資決策導致的損失</li>
                <li>數據錯誤、延遲或不完整</li>
                <li>平台中斷或技術故障</li>
                <li>未經授權的訪問或數據洩露</li>
                <li>任何間接、附帶或後果性損害</li>
              </ul>
              <p className="mt-2">
                使用本平台即表示您同意本免責聲明的所有條款。
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 底部信息 */}
      <div className="text-xs text-gray-600 bg-white p-2 rounded border border-gray-200">
        <p>
          <strong>更新時間：</strong> {new Date().toLocaleDateString('zh-TW')}
        </p>
        <p className="mt-1">
          如有任何疑問，請聯繫我們的客服團隊。
        </p>
      </div>
    </div>
  );
}
