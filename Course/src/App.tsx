import { type JSX } from "react";

// ----- Types -----
interface CoursePartBase {
  name: string;
  exerciseCount: number;
}

// New interface for parts that have a description
interface CoursePartDescription extends CoursePartBase {
  description: string;
}

interface CoursePartBasic extends CoursePartDescription {
  kind: "basic";
}

interface CoursePartGroup extends CoursePartBase {
  groupProjectCount: number;
  kind: "group";
}

interface CoursePartBackground extends CoursePartDescription {
  backgroundMaterial: string;
  kind: "background";
}

interface CoursePartSpecial extends CoursePartDescription {
  requirements: string[];
  kind: "special";
}

type CoursePart =
  | CoursePartBasic
  | CoursePartGroup
  | CoursePartBackground
  | CoursePartSpecial;

// ----- Exhaustiveness helper -----
function assertNever(x: never): never {
  throw new Error("Unhandled discriminated union member: " + JSON.stringify(x));
}

// ----- Components (typed by parameter) -----
const Header = ({ name }: { name: string }): JSX.Element => <h1>{name}</h1>;

type PartProps = { part: CoursePart };
const Part = ({ part }: PartProps): JSX.Element => {
  switch (part.kind) {
    case "basic":
      return (
        <div>
          <strong>{part.name}</strong> ({part.exerciseCount})
          <div><em>{part.description}</em></div>
        </div>
      );
    case "group":
      return (
        <div>
          <strong>{part.name}</strong> ({part.exerciseCount})
          <div>Group projects: {part.groupProjectCount}</div>
        </div>
      );
    case "background":
      return (
        <div>
          <strong>{part.name}</strong> ({part.exerciseCount})
          <div><em>{part.description}</em></div>
          <div>Background material: <a href={part.backgroundMaterial}>{part.backgroundMaterial}</a></div>
        </div>
      );
    case "special":
      return (
        <div>
          <strong>{part.name}</strong> ({part.exerciseCount})
          <div><em>{part.description}</em></div>
          <div>Requirements: {part.requirements.join(", ")}</div>
        </div>
      );
    default:
      return assertNever(part);
  }
};

type ContentProps = { parts: CoursePart[] };
const Content = ({ parts }: ContentProps): JSX.Element => (
  <div>
    {parts.map((p) => (
      <div key={p.name} style={{ marginBottom: 12 }}>
        <Part part={p} />
      </div>
    ))}
  </div>
);

type TotalProps = { parts: CoursePart[] };
const Total = ({ parts }: TotalProps): JSX.Element => (
  <p>Number of exercises: {parts.reduce((sum, p) => sum + p.exerciseCount, 0)}</p>
);

// ----- Example data & App -----
const courseParts: CoursePart[] = [
  {
    name: "Fundamentals",
    exerciseCount: 10,
    description: "This is an awesome course part",
    kind: "basic",
  },
  {
    name: "Using props to pass data",
    exerciseCount: 7,
    groupProjectCount: 3,
    kind: "group",
  },
  {
    name: "Basics of type Narrowing",
    exerciseCount: 7,
    description: "How to go from unknown to string",
    kind: "basic",
  },
  {
    name: "Deeper type usage",
    exerciseCount: 14,
    description: "Confusing description",
    backgroundMaterial: "https://type-level-typescript.com/template-literal-types",
    kind: "background",
  },
  {
    name: "TypeScript in frontend",
    exerciseCount: 10,
    description: "a hard part",
    kind: "basic",
  },
  {
    name: "Backend development",
    exerciseCount: 21,
    description: "Typing the backend",
    requirements: ["nodejs", "jest"],
    kind: "special",
  },
];

const App = (): JSX.Element => {
  const courseName = "Half Stack application development";

  return (
    <div style={{ fontFamily: "sans-serif", padding: 20 }}>
      <Header name={courseName} />
      <Content parts={courseParts} />
      <Total parts={courseParts} />
    </div>
  );
};

export default App;

