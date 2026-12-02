import { useState } from "react";
import aiApi from "../api/aiApi";

function AITest() {

    const [result, setResult] = useState("");

    const testPerformance = async () => {
        try {
            const response = await aiApi.getPerformanceScore({
                total_solved: 120,
                easy_count: 50,
                medium_count: 50,
                hard_count: 20
            });

            setResult(JSON.stringify(response.data, null, 2));

        } catch (error) {
            console.log(error);
            setResult(
                JSON.stringify(
                    error.response?.data || error.message,
                    null,
                    2
                )
            );
        }
    };

    return (
        <div>
            <h2>CodePulse AI Testing</h2>

            <button onClick={testPerformance}>
                Test Performance Score
            </button>

            <pre>{result}</pre>
        </div>
    );
}

export default AITest;