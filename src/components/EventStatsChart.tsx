import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EventStatsChartProps {
  registrations: number;
  participants: number;
  maxRegistrations: number;
  eventStatus: "UPCOMING" | "ONGOING" | "COMPLETED";
}

const COLORS = {
  primary: "hsl(var(--primary))",
  success: "hsl(var(--success))",
  muted: "hsl(var(--muted))",
  warning: "hsl(var(--warning))",
};

export function EventStatsChart({ registrations, participants, maxRegistrations, eventStatus }: EventStatsChartProps) {
  // Different chart data based on event status
  const isUpcoming = eventStatus === "UPCOMING";
  
  // For UPCOMING: Registrations vs Available Slots
  // For ONGOING/COMPLETED: Checked In vs Not Checked In (from registered)
  const remaining = Math.max(0, maxRegistrations - registrations);
  const notCheckedIn = Math.max(0, registrations - participants);

  const data = isUpcoming
    ? [
        { name: "Registered", value: registrations, color: COLORS.primary },
        { name: "Available Slots", value: remaining, color: COLORS.muted },
      ].filter(item => item.value > 0)
    : [
        { name: "Checked In", value: participants, color: COLORS.success },
        { name: "Not Checked In", value: notCheckedIn, color: COLORS.warning },
      ].filter(item => item.value > 0);

  // If no data, show empty state
  if (data.length === 0 || (isUpcoming && maxRegistrations === 0) || (!isUpcoming && registrations === 0)) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Event Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">No data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">
          {isUpcoming ? "Registration Status" : "Attendance Overview"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={35}
                outerRadius={60}
                paddingAngle={2}
                dataKey="value"
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => [`${value}`, name]}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value: string) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Stats Summary */}
        <div className={`grid ${isUpcoming ? "grid-cols-2" : "grid-cols-3"} gap-2 mt-2 text-center`}>
          {isUpcoming ? (
            <>
              <div className="p-2 rounded-lg bg-primary/10">
                <p className="text-lg font-bold text-primary">{registrations}</p>
                <p className="text-[10px] text-muted-foreground">Registered</p>
              </div>
              <div className="p-2 rounded-lg bg-muted">
                <p className="text-lg font-bold text-muted-foreground">{maxRegistrations}</p>
                <p className="text-[10px] text-muted-foreground">Max Slots</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-2 rounded-lg bg-success/10">
                <p className="text-lg font-bold text-success">{participants}</p>
                {/*<p className="text-[10px] text-muted-foreground">Checked In</p>*/}
                <p className="text-[10px] text-muted-foreground">Participated</p>
              </div>
              <div className="p-2 rounded-lg bg-primary/10">
                <p className="text-lg font-bold text-primary">{registrations}</p>
                <p className="text-[10px] text-muted-foreground">Registered</p>
              </div>
              <div className="p-2 rounded-lg bg-warning/10">
                <p className="text-lg font-bold text-warning">{notCheckedIn}</p>
                <p className="text-[10px] text-muted-foreground">Absent</p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default EventStatsChart;




{/*import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EventStatsChartProps {
  registrations: number;
  participants: number;
  maxRegistrations: number;
}

const COLORS = ["hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--muted))"];

export function EventStatsChart({ registrations, participants, maxRegistrations }: EventStatsChartProps) {
  // Calculate remaining slots
  const remaining = Math.max(0, maxRegistrations - registrations);
  const notCheckedIn = Math.max(0, registrations - participants);

  const data = [
    { name: "Checked In", value: participants, color: COLORS[1] },
    { name: "Registered (Not Checked In)", value: notCheckedIn, color: COLORS[0] },
    { name: "Available Slots", value: remaining, color: COLORS[2] },
  ].filter(item => item.value > 0);

  // If no data, show empty state
  if (data.length === 0 || maxRegistrations === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Event Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">No registration data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Registration Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => [`${value}`, name]}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value: string) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

       
        <div className="grid grid-cols-3 gap-2 mt-4 text-center">
          <div className="p-2 rounded-lg bg-success/10">
            <p className="text-lg font-bold text-success">{participants}</p>
            <p className="text-[10px] text-muted-foreground">Checked In</p>
          </div>
          <div className="p-2 rounded-lg bg-primary/10">
            <p className="text-lg font-bold text-primary">{registrations}</p>
            <p className="text-[10px] text-muted-foreground">Registered</p>
          </div>
          <div className="p-2 rounded-lg bg-muted">
            <p className="text-lg font-bold text-muted-foreground">{maxRegistrations}</p>
            <p className="text-[10px] text-muted-foreground">Max Slots</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default EventStatsChart;
*/}