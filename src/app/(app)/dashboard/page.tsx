import { SubjectForm } from '@/components/subject-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <div className="container mx-auto">
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome, Student!
          </h1>
          <p className="text-muted-foreground">
            What will you master today?
          </p>
        </div>
        
        <Card className="max-w-2xl mx-auto w-full">
            <CardHeader>
                <CardTitle>Start a New Subject</CardTitle>
                <CardDescription>Enter any subject you want to learn, from "Quantum Physics" to "Creative Writing". Our AI will generate a personalized roadmap for you.</CardDescription>
            </CardHeader>
            <CardContent>
                <SubjectForm />
            </CardContent>
        </Card>

        {/* Placeholder for "Recent Subjects" */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-4">Recent Subjects</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Data Structures</CardTitle>
                <CardDescription>75% complete</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Next up: Hash Tables</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
