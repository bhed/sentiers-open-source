"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { TensionEntry } from "@/lib/repo";

export default function TensionChart({ history }: { history: TensionEntry[] }) {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;

    const data = history.length > 1 ? history : [...history, ...history];
    const width = 900;
    const height = 240;
    const margin = { top: 10, right: 24, bottom: 30, left: 40 };

    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    const x = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => d.chapter) as [number, number])
      .range([margin.left, width - margin.right]);

    const y = d3.scaleLinear().domain([0, 100]).range([height - margin.bottom, margin.top]);

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(Math.min(data.length, 12)).tickFormat((d) => `C${d}`))
      .selectAll("text")
      .attr("font-family", "Inter, sans-serif")
      .attr("font-size", 11);

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5))
      .selectAll("text")
      .attr("font-family", "Inter, sans-serif")
      .attr("font-size", 11);

    const line = d3
      .line<TensionEntry>()
      .x((d) => x(d.chapter))
      .y((d) => y(d.score))
      .curve(d3.curveMonotoneX);

    svg
      .append("path")
      .datum(history)
      .attr("fill", "none")
      .attr("stroke", "#1f1f1c")
      .attr("stroke-width", 2)
      .attr("d", line);

    svg
      .append("g")
      .selectAll("circle")
      .data(history)
      .join("circle")
      .attr("cx", (d) => x(d.chapter))
      .attr("cy", (d) => y(d.score))
      .attr("r", 4)
      .attr("fill", "#c25d3d");
  }, [history]);

  return (
    <div className="border border-ink-200 bg-white">
      <svg ref={ref} className="w-full h-[240px]" />
    </div>
  );
}
