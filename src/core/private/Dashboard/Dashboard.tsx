import { useAuth } from "@/components/ContextApi/AuthContext.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { Building2, CalendarClock, Users } from "lucide-react";

const bookingsTrendData = [
  { label: "Mon", bookings: 8 },
  { label: "Tue", bookings: 12 },
  { label: "Wed", bookings: 9 },
  { label: "Thu", bookings: 15 },
  { label: "Fri", bookings: 11 },
  { label: "Sat", bookings: 6 },
  { label: "Sun", bookings: 4 },
];

const bookingsByStatusData = [
  { name: "Confirmed", value: 62, fill: "var(--color-confirmed)" },
  { name: "Pending", value: 21, fill: "var(--color-pending)" },
  { name: "Cancelled", value: 9, fill: "var(--color-cancelled)" },
];

const bookingsByBuildingData = [
  { name: "Building A", value: 18 },
  { name: "Building B", value: 12 },
  { name: "Building C", value: 9 },
  { name: "Building D", value: 5 },
];

const bookingsTrendConfig: ChartConfig = {
  bookings: {
    label: "Bookings",
    color: "hsl(217.2 91.2% 59.8%)",
  },
};

const bookingsByStatusConfig: ChartConfig = {
  confirmed: {
    label: "Confirmed",
    color: "hsl(217.2 91.2% 59.8%)",
  },
  pending: {
    label: "Pending",
    color: "hsl(43.3 96.4% 56.3%)",
  },
  cancelled: {
    label: "Cancelled",
    color: "hsl(0 84.2% 60.2%)",
  },
};

const bookingsByBuildingConfig: ChartConfig = {
  bookings: {
    label: "Bookings",
    color: "hsl(222.2 84% 56.5%)",
  },
};

export default function Dashboard() {
  const { user } = useAuth();

  // TODO: Replace mock values with real API data
  const totalBuildings = 12;
  const totalUsers = 245;
  const totalBookingsToday = 18;
  // const [branchId, setBranchId] = useState<number | null>(null);
  // const { branches, branchLoading } = useBranches();
  // const { setLowStock, setOutOfStock } = useDashboardContext();

  // useEffect(() => {
  //   if (branches.length > 0 && branchId === null) {
  //     setBranchId(branches[0].value);
  //   }
  // }, [branches]);

  // const isQueryEnabled = branchId !== null;

  // const { data: fetchedHeaderData } = useApiGet<GetDashboardHeaderDataResponse>(
  //   QUERY_KEYS.GET_DASHBOARD_HEADER_DATA(branchId),
  //   {
  //     retry: 0,
  //     enabled: isQueryEnabled,
  //   }
  // );

  // useEffect(() => {
  //   if (fetchedHeaderData?.data) {
  //     setLowStock(fetchedHeaderData.data.lowStock);
  //     setOutOfStock(fetchedHeaderData.data.outOfStock);
  //   }
  // }, [fetchedHeaderData]);

  // const stats = [
  //   {
  //     title: "Today's Sales",
  //     value: fetchedHeaderData?.data?.todaySales,
  //     // change: "+12% from yesterday",
  //     icon: ShoppingCart,
  //     trend: fetchedHeaderData?.data?.todaySalesTrend,
  //   },
  //   {
  //     title: "Monthly Revenue",
  //     value: fetchedHeaderData?.data?.monthlySales,
  //     // change: "+18% from last month",
  //     icon: TrendingUp,
  //     trend: fetchedHeaderData?.data?.monthlySalesTrend,
  //   },
  //   {
  //     title: "Weekly Revenue",
  //     value: fetchedHeaderData?.data?.weeklySales,
  //     // change: "Within next 30 days",
  //     icon: TrendingUp,
  //     trend: fetchedHeaderData?.data?.weeklySalesTrend,
  //   },
  //   {
  //     title: "Products in Stock",
  //     value: fetchedHeaderData?.data?.productStock,
  //     // change: "23 low stock items",
  //     icon: Package,
  //     // trend: "warning",
  //   },
  //   {
  //     title: "Active Patients",
  //     value: fetchedHeaderData?.data?.activePatients,
  //     // change: "+5 new today",
  //     icon: Users,
  //     // trend: "up",
  //   },
  //   {
  //     title: "VAT Collected",
  //     value: fetchedHeaderData?.data?.vatAmount,
  //     // change: "13% VAT this month",
  //     icon: DollarSign,
  //     // trend: "neutral",
  //   },
  // ];

  // const getTrendColor = (trend: string | undefined) => {
  //   switch (trend) {
  //     case DashboardStat.Positive:
  //       return "text-success";
  //     case DashboardStat.Negative:
  //       return "text-warning";
  //     case DashboardStat.Neutral:
  //       return "text-muted-foreground";
  //     default:
  //       return "text-muted-foreground";
  //   }
  // };

  // const getTrendBg = (trend: string | undefined) => {
  //   switch (trend) {
  //     case DashboardStat.Positive:
  //       return "bg-success-light";
  //     case DashboardStat.Negative:
  //       return "bg-warning-light";
  //     case DashboardStat.Neutral:
  //       return "bg-muted";
  //     default:
  //       return "bg-muted";
  //   }
  // };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back,{" "}
            <span className="font-medium text-foreground">
              {user?.fullName || "User"}
            </span>
            . Here’s a quick overview of today.
          </p>
        </div>
        <div className="w-full sm:w-64" />
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Total Buildings
            </CardTitle>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700">
              <Building2 className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">
              {totalBuildings}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Buildings currently active in the system.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Total Users
            </CardTitle>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
              <Users className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">
              {totalUsers.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Users with access to the platform.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Bookings Today
            </CardTitle>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CalendarClock className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-900">
              {totalBookingsToday}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Total bookings created for today.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Area / line-style chart */}
        <Card className="border-slate-200 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-900">
              Bookings over the last 7 days
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Trend of total bookings per day.
            </p>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={bookingsTrendConfig}
              className="h-64 w-full"
            >
              <AreaChart data={bookingsTrendData}>
                <defs>
                  <linearGradient id="fillBookings" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(217.2 91.2% 59.8%)"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(217.2 91.2% 59.8%)"
                      stopOpacity={0.05}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={32}
                  allowDecimals={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="hsl(217.2 91.2% 59.8%)"
                  strokeWidth={2}
                  fill="url(#fillBookings)"
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Pie chart */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-900">
              Bookings by status
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Distribution of confirmed, pending, and cancelled bookings.
            </p>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={bookingsByStatusConfig}
              className="h-64 w-full"
            >
              <PieChart>
                <Pie
                  data={bookingsByStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {bookingsByStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <ChartLegend content={<ChartLegendContent nameKey="name" />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bar chart */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-900">
            Bookings by building
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Comparison of bookings across buildings.
          </p>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={bookingsByBuildingConfig}
            className="h-72 w-full"
          >
            <BarChart data={bookingsByBuildingData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={32}
                allowDecimals={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="value"
                radius={[6, 6, 0, 0]}
                fill="hsl(222.2 84% 56.5%)"
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
