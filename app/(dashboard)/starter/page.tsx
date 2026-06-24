import { PlusIcon, SparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function StarterPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Starter Page</h1>
        <p className="text-sm text-muted-foreground">
          A blank canvas. Duplicate this file to start a new section.
        </p>
      </div>

      <Card>
        <CardContent>
          <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-lg border border-dashed p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <SparklesIcon className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold">Build something here</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                This empty page is wired into the sidebar and layout. Add your
                own components, tables, forms, or charts to make it yours.
              </p>
            </div>
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add content
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
