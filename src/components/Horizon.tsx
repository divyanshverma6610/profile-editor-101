import GradientASCII from "./GradientASCII";

export default function Horizon() {
  return (
    <div className="horizon" aria-hidden="true">
      <GradientASCII
        colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
        shape="horizon"
        characters=" =+xX0S8#@"
        cellSize={18}
        density={0.8}
      />
    </div>
  );
}
