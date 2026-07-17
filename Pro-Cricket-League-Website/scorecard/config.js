// ============================================================
// PCL SCORECARD — CONFIG
// ============================================================
// Edit this file to point at different tournaments or to add
// an API key/header if your manager's endpoint ever requires one.
// Nothing else in the project needs to change.
// ============================================================

const PCL_CONFIG = {
  // Base REST endpoint (tournament id gets appended as /cat/{id})
  baseUrl: "https://procorporateleague.com/pcl_rest/api/v1/pcl/cat/",

  // If your manager's API ever needs a key, put it here and it will be sent as a Bearer
  // header (uncomment "headers" below in script.js buildFetchOptions()).
  // Leave blank if the endpoint is public — the two feeds below don't require one.
  apiKey: "",

  // Tournaments available in the dropdown. Add more by copying a line —
  // id is the number from the end of the API URL your manager gave you,
  // e.g. https://procorporateleague.com/pcl_rest/api/v1/pcl/cat/8004 -> id: 8004
  tournaments: [
    { id: "8004", label: "PCL-10 — #CorporateKaWorldCup (Season 11)" },
    { id: "8002", label: "PCL-11 — Corporate Houses (DafaNews)" },
  ],
};
