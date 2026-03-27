import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { RfpVar } from "@/pages/RfpVar";
import { RfpDetailPage } from "@/pages/RfpDetailPage";

function Router() {
  return (
    <Switch>
      {/* Add pages below */}
      <Route path="/" component={RfpVar} />
      <Route path="/rfp/:id" component={RfpDetailPage} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
