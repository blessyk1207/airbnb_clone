declare module "swagger-ui-react" {
  import * as React from "react";

  const SwaggerUI: React.ComponentType<{
    spec: object;
  }>;

  export default SwaggerUI;
}