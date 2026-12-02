import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

function WeeklyChart({ weeklyData = [] }) {

    const days = [
        "Mon", "Tue", "Wed", "Thu",
        "Fri", "Sat", "Sun"
    ];

    const data = days.map((day, index) => {

        const date = new Date();
        const today = date.getDay();

        const difference = index - (
            today === 0 ? 6 : today - 1
        );

        date.setDate(date.getDate() + difference);

        const dateString = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        const record = weeklyData.find(
            item => item.date === dateString
        );

        return {
            day,
            problems: record
                ? Number(record.problemSolved)
                : 0
        };
    });

    const totalProblems = data.reduce(
        (total, item) => total + item.problems,
        0
    );

    const dailyAverage = totalProblems / 7;

    const bestDay = data.reduce(
        (best, current) =>
            current.problems > best.problems ? current : best,
        data[0]
    );

    return (

        <div className="chart-card">

            <div className="chart-header">

                <div className="chart-title-row">

                    <div className="chart-main-icon">
                        📈
                    </div>

                    <div>
                        <h3>Weekly Activity</h3>

                        <p>
                            Your actual coding activity this week
                        </p>
                    </div>

                </div>

                <span className="chart-badge">
                    This Week
                </span>

            </div>

            <div className="chart-summary">

                <div>
                    <span>Total Solved</span>
                    <strong>{totalProblems}</strong>
                </div>

                <div>
                    <span>Daily Average</span>
                    <strong>{dailyAverage.toFixed(1)}</strong>
                </div>

                <div>
                    <span>Best Day</span>
                    <strong>
                        {totalProblems === 0 ? "-" : bestDay.day}
                    </strong>
                </div>

            </div>

            <div className="chart-container">

                <ResponsiveContainer width="100%" height="100%">

                    <AreaChart
                        data={data}
                        margin={{
                            top: 10,
                            right: 10,
                            left: -20,
                            bottom: 0
                        }}
                    >

                        <defs>

                            <linearGradient
                                id="weeklyGradient"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >

                                <stop
                                    offset="0%"
                                    stopColor="#7c3aed"
                                    stopOpacity={0.35}
                                />

                                <stop
                                    offset="100%"
                                    stopColor="#7c3aed"
                                    stopOpacity={0.02}
                                />

                            </linearGradient>

                        </defs>

                        <CartesianGrid
                            vertical={false}
                            stroke="#e5e7eb"
                            strokeDasharray="4 4"
                        />

                        <XAxis
                            dataKey="day"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />

                        <YAxis
                            allowDecimals={false}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />

                        <Tooltip
                            formatter={(value) => [
                                `${value} problems`,
                                "Solved"
                            ]}
                            contentStyle={{
                                border: "none",
                                borderRadius: "12px",
                                boxShadow:
                                    "0 10px 30px rgba(15,23,42,0.12)"
                            }}
                        />

                        <Area
                            type="monotone"
                            dataKey="problems"
                            stroke="#7c3aed"
                            strokeWidth={3}
                            fill="url(#weeklyGradient)"
                            dot={{
                                r: 5,
                                fill: "#ffffff",
                                stroke: "#7c3aed",
                                strokeWidth: 3
                            }}
                            activeDot={{
                                r: 7,
                                fill: "#7c3aed"
                            }}
                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
}

export default WeeklyChart;