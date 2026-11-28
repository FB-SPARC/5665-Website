import ProjectsClient from "../projects/ProjectsClient";

export default function Page() {
  return (
    <ProjectsClient
      table="actfirst_projects"
      heading="ActFIRST Projects"
      subtitle="Projects, books, videos and more shown on the ActFIRST site."
      urlPrefix="/actfirst/projects/"
      withCategory
    />
  );
}
