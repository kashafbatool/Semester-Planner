import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

export default function Grades() {
  const [items, setItems] = useState([{ name: "Midterm", weight: 30, grade: 85 }]);
  const [newName, setNewName] = useState("");
  const [newWeight, setNewWeight] = useState("");
  const [newGrade, setNewGrade] = useState("");

  const addItem = () => {
    if (!newName || !newWeight || !newGrade) return;
    setItems([...items, { name: newName, weight: parseFloat(newWeight), grade: parseFloat(newGrade) }]);
    setNewName("");
    setNewWeight("");
    setNewGrade("");
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const currentGrade = items.reduce((sum, item) => sum + (item.grade * (item.weight / totalWeight)), 0);

  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      <header>
        <h1 className="text-3xl font-display font-bold">Grade Calculator</h1>
        <p className="text-muted-foreground">Track your progress and estimate final grades.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Assessments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-4 gap-4 mb-4 font-bold text-xs uppercase text-muted-foreground">
              <div className="col-span-2">Name</div>
              <div>Weight (%)</div>
              <div>Grade (%)</div>
            </div>
            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-4 gap-4 items-center p-2 border rounded-lg">
                <div className="col-span-2 font-medium">{item.name}</div>
                <div>{item.weight}%</div>
                <div>{item.grade}%</div>
                <Button variant="ghost" size="icon" className="absolute right-4" onClick={() => removeItem(i)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}

            <div className="grid grid-cols-4 gap-4 mt-8 pt-4 border-t">
              <Input className="col-span-2" placeholder="Assessment Name" value={newName} onChange={e => setNewName(e.target.value)} />
              <Input placeholder="Weight" type="number" value={newWeight} onChange={e => setNewWeight(e.target.value)} />
              <Input placeholder="Grade" type="number" value={newGrade} onChange={e => setNewGrade(e.target.value)} />
            </div>
            <Button className="w-full" onClick={addItem}>
              <Plus className="w-4 h-4 mr-2" />
              Add Assessment
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground uppercase font-bold tracking-wider">Current Average</p>
              <h2 className="text-6xl font-display font-black text-primary">{currentGrade.toFixed(1)}%</h2>
            </div>
            <div className="pt-4 border-t space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Total Weight:</span>
                <span className={totalWeight > 100 ? "text-destructive" : ""}>{totalWeight}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
