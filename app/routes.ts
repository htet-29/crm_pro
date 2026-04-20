import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  layout("./routes/layouts/home.tsx", [
    index("routes/home/index.tsx"),
    route("about", "routes/about/index.tsx"),
  ]),
] satisfies RouteConfig;
