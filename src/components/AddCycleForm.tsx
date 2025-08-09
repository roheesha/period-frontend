// src/components/AddCycleForm.tsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/api"; // <-- use the shared axios instance

function parseApiError(err: any): string {
    const data = err?.response?.data;
    if (typeof data === "string") return data;
    if (data?.detail) return String(data.detail);
    if (data && typeof data === "object") {
        try {
            const parts = Object.entries(data).map(([k, v]: any) =>
                Array.isArray(v) ? `${k}: ${v.join(" ")}` : `${k}: ${String(v)}`
            );
            if (parts.length) return parts.join(" | ");
        } catch { }
    }
    return "Failed to add cycle.";
}

export default function AddCycleForm({ onSuccess }: { onSuccess?: () => void }) {
    const { isAuthenticated } = useAuth();
    const [startDate, setStartDate] = useState("");
    const [cycleLength, setCycleLength] = useState(28);
    const [periodLength, setPeriodLength] = useState(5);
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isAuthenticated) {
            alert("You are not logged in.");
            return;
        }
        setSaving(true);
        try {
            await api.post("/cycles/", {
                start_date: startDate, // YYYY-MM-DD
                cycle_length: Number(cycleLength),
                period_length: Number(periodLength),
                notes: notes || undefined,
            });
            setStartDate("");
            setCycleLength(28);
            setPeriodLength(5);
            setNotes("");
            onSuccess?.();
        } catch (err: any) {
            console.error("Add cycle error:", err?.response?.data || err);
            alert(parseApiError(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <div className="sm:col-span-1">
                <label className="block text-sm text-gray-600 mb-1">Start Date</label>
                <input
                    className="w-full border rounded px-2 py-1"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                />
            </div>
            <div className="sm:col-span-1">
                <label className="block text-sm text-gray-600 mb-1">Cycle Length</label>
                <input
                    className="w-full border rounded px-2 py-1"
                    type="number"
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    min={15}
                    max={60}
                    required
                />
            </div>
            <div className="sm:col-span-1">
                <label className="block text-sm text-gray-600 mb-1">Period Length</label>
                <input
                    className="w-full border rounded px-2 py-1"
                    type="number"
                    value={periodLength}
                    onChange={(e) => setPeriodLength(Number(e.target.value))}
                    min={1}
                    max={14}
                    required
                />
            </div>
            <div className="sm:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Notes</label>
                <input
                    className="w-full border rounded px-2 py-1"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
            </div>
            <div className="sm:col-span-5">
                <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 bg-pink-600 text-white rounded hover:bg-pink-700 disabled:opacity-50"
                >
                    {saving ? "Adding..." : "Add Cycle"}
                </button>
            </div>
        </form>
    );
}
