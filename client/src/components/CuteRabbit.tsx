import React from "react";

export type RabbitExpression = "happy" | "sad" | "eating" | "thinking" | "excited";

interface CuteRabbitProps {
  expression?: RabbitExpression;
  size?: "small" | "medium" | "large";
  animated?: boolean;
  className?: string;
}

/**
 * 蠢萌的幾何線條兔兔視覺元素
 * 使用簡單的幾何形狀組合，支援多種表情與動畫效果
 */
export function CuteRabbit({
  expression = "happy",
  size = "medium",
  animated = true,
  className = "",
}: CuteRabbitProps) {
  const sizeMap = {
    small: "w-12 h-12",
    medium: "w-20 h-20",
    large: "w-32 h-32",
  };

  const getEarRotation = () => {
    if (!animated) return "";
    return "animate-bounce";
  };

  const getBodyAnimation = () => {
    if (!animated) return "";
    switch (expression) {
      case "happy":
        return "animate-pulse";
      case "eating":
        return "animate-bounce";
      case "excited":
        return "animate-spin";
      default:
        return "";
    }
  };

  return (
    <div className={`flex items-center justify-center ${sizeMap[size]} ${className}`}>
      {/* 兔兔身體 - 使用 SVG 繪製幾何線條 */}
      <svg
        viewBox="0 0 100 120"
        className={`w-full h-full ${getBodyAnimation()}`}
        style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))" }}
      >
        {/* 左耳 */}
        <ellipse
          cx="30"
          cy="20"
          rx="8"
          ry="20"
          fill="none"
          stroke="#FF69B4"
          strokeWidth="2"
          className={getEarRotation()}
          style={{ transformOrigin: "30px 40px" }}
        />

        {/* 右耳 */}
        <ellipse
          cx="70"
          cy="20"
          rx="8"
          ry="20"
          fill="none"
          stroke="#FF69B4"
          strokeWidth="2"
          className={getEarRotation()}
          style={{ transformOrigin: "70px 40px" }}
        />

        {/* 頭部 - 圓形 */}
        <circle cx="50" cy="50" r="18" fill="none" stroke="#FF69B4" strokeWidth="2" />

        {/* 身體 - 橢圓形 */}
        <ellipse cx="50" cy="85" rx="15" ry="20" fill="none" stroke="#FF69B4" strokeWidth="2" />

        {/* 表情根據狀態變化 */}
        {expression === "happy" && (
          <>
            {/* 眼睛 - 開心 */}
            <circle cx="44" cy="48" r="2" fill="#FF69B4" />
            <circle cx="56" cy="48" r="2" fill="#FF69B4" />
            {/* 嘴巴 - 笑臉 */}
            <path d="M 45 52 Q 50 54 55 52" stroke="#FF69B4" strokeWidth="1.5" fill="none" />
          </>
        )}

        {expression === "sad" && (
          <>
            {/* 眼睛 - 難過 */}
            <circle cx="44" cy="48" r="2" fill="#FF69B4" />
            <circle cx="56" cy="48" r="2" fill="#FF69B4" />
            {/* 嘴巴 - 難過 */}
            <path d="M 45 54 Q 50 52 55 54" stroke="#FF69B4" strokeWidth="1.5" fill="none" />
          </>
        )}

        {expression === "eating" && (
          <>
            {/* 眼睛 - 吃東西 */}
            <circle cx="44" cy="48" r="2" fill="#FF69B4" />
            <circle cx="56" cy="48" r="2" fill="#FF69B4" />
            {/* 嘴巴 - 吃東西 */}
            <rect x="46" y="51" width="8" height="4" fill="#FF69B4" rx="1" />
          </>
        )}

        {expression === "thinking" && (
          <>
            {/* 眼睛 - 思考 */}
            <circle cx="44" cy="48" r="2" fill="#FF69B4" />
            <circle cx="56" cy="48" r="2" fill="#FF69B4" />
            {/* 嘴巴 - 思考 */}
            <circle cx="50" cy="53" r="1.5" fill="#FF69B4" />
          </>
        )}

        {expression === "excited" && (
          <>
            {/* 眼睛 - 興奮 */}
            <circle cx="44" cy="46" r="2.5" fill="#FF69B4" />
            <circle cx="56" cy="46" r="2.5" fill="#FF69B4" />
            {/* 嘴巴 - 興奮 */}
            <path d="M 45 52 Q 50 55 55 52" stroke="#FF69B4" strokeWidth="2" fill="none" />
            {/* 星星裝飾 */}
            <text x="35" y="35" fontSize="8" fill="#FFD700">
              ✨
            </text>
            <text x="65" y="35" fontSize="8" fill="#FFD700">
              ✨
            </text>
          </>
        )}

        {/* 前腿 */}
        <line x1="40" y1="100" x2="40" y2="115" stroke="#FF69B4" strokeWidth="2" />
        <line x1="60" y1="100" x2="60" y2="115" stroke="#FF69B4" strokeWidth="2" />
      </svg>
    </div>
  );
}

/**
 * 兔兔報馬仔通知卡片
 * 用於在通知中顯示兔兔帶著消息
 */
export function RabbitMessenger({
  message,
  subMessage,
  expression = "happy",
  onClick,
}: {
  message: string;
  subMessage?: string;
  expression?: RabbitExpression;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow border border-pink-200"
    >
      <div className="flex items-center gap-4">
        <CuteRabbit expression={expression} size="medium" animated />
        <div className="flex-1">
          <p className="text-lg font-semibold text-gray-800">{message}</p>
          {subMessage && <p className="text-sm text-gray-600 mt-1">{subMessage}</p>}
        </div>
      </div>
    </div>
  );
}
