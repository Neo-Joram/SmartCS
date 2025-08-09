// src/components/StatCard.jsx
import { Card, Statistic, Progress, Badge } from "antd";

export default function StatCard({
  title,
  value,
  icon,
  valueColor,
  borderColor,
  backgroundFrom,
  backgroundTo,
  progressPercent,
  badgeText,
  badgeColor,
  footer,
}) {
  return (
    <Card
      hoverable
      className={`transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-l-4 ${borderColor} bg-gradient-to-br ${backgroundFrom} ${backgroundTo}`}
      bodyStyle={{ padding: "24px" }}
    >
      <Statistic
        title={
          <span className="text-gray-700 font-semibold text-sm">{title}</span>
        }
        value={value}
        prefix={icon}
        valueStyle={{
          color: valueColor,
          fontSize: "24px",
          fontWeight: "bold",
        }}
      />
      <div className="mt-3 flex justify-between items-center">
        <span className="text-xs text-gray-600">{footer}</span>
        {badgeText && (
          <Badge count={badgeText} style={{ backgroundColor: badgeColor }} />
        )}
      </div>
      {typeof progressPercent === "number" && (
        <Progress
          percent={progressPercent}
          size="small"
          strokeColor={valueColor}
          className="mt-2"
        />
      )}
    </Card>
  );
}
