import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusesSection } from '../components/StatusesSection'
import { CustomFieldsSection } from '../components/CustomFieldsSection'
import { TemplatesSection } from '../components/TemplatesSection'
import { ImportExportSection } from '../components/ImportExportSection'

export function ProjectSettingsPage({ projectId, canManage }: { projectId: string; canManage: boolean }) {
  return (
    <Tabs defaultValue="statuses">
      <TabsList>
        <TabsTrigger value="statuses">وضعیت‌ها</TabsTrigger>
        <TabsTrigger value="fields">فیلدهای سفارشی</TabsTrigger>
        <TabsTrigger value="templates">قالب‌ها</TabsTrigger>
        <TabsTrigger value="import-export">ورود/خروج</TabsTrigger>
      </TabsList>

      <TabsContent value="statuses" className="mt-4">
        <StatusesSection projectId={projectId} canManage={canManage} />
      </TabsContent>
      <TabsContent value="fields" className="mt-4">
        <CustomFieldsSection projectId={projectId} canManage={canManage} />
      </TabsContent>
      <TabsContent value="templates" className="mt-4">
        <TemplatesSection projectId={projectId} canManage={canManage} />
      </TabsContent>
      <TabsContent value="import-export" className="mt-4">
        <ImportExportSection projectId={projectId} />
      </TabsContent>
    </Tabs>
  )
}
