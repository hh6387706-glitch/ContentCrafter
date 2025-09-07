import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function LoadingState() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="fade-in" data-testid="card-loading-state">
      <CardContent className="p-8 text-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Analyzing Content...</h3>
          <p className="text-sm text-muted-foreground">
            Extracting title, content, images, and CTAs from the webpage
          </p>
          <div className="w-full max-w-md">
            <Progress value={progress} className="w-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
