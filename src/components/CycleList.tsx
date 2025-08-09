import React, { useEffect, useState } from 'react';
import { fetchCycles } from '../api/api';

interface Cycle {
    id: number;
    start_date: string;
    end_date: string;
    predicted_period_date: string;
    // add other fields from your API response if needed
}

const CycleList: React.FC = () => {
    const [cycles, setCycles] = useState<Cycle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchCycles()
            .then(data => {
                setCycles(data);
                setLoading(false);
            })
            .catch(() => {
                setError('Failed to load cycle data.');
                setLoading(false);
            });
    }, []);

    if (loading) return <div>Loading cycle data...</div>;
    if (error) return <div className="text-red-600">{error}</div>;

    return (
        <div>
            <h2>Cycle List</h2>
            <ul>
                {cycles.map(cycle => (
                    <li key={cycle.id}>
                        Cycle from {cycle.start_date} to {cycle.end_date}, predicted period on {cycle.predicted_period_date}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default CycleList;
