import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { ProgressBar, Stat } from '@/components/common/widgets'
import { Card } from '@/components/ui/card'
import { TopicList } from '@/features/progress/TopicList'
import { TaskSummary } from '@/features/study-plans/TaskSummary'
import { useDashboard } from './api'

export function DashboardPage() {
  const dashboard = useDashboard()
  return (
    <Query query={dashboard}>{(d) => (
      <>
        <PageHeader title={`Welcome back, ${d.user.fullName}`} description="Your learning at a glance." />
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat name="Enrolled subjects" value={d.selectedSubjects} />
            <Stat name="Total topics" value={d.totalTopics} />
            <Stat name="Completed topics" value={d.completedTopics} />
            <Stat name="Average mastery" value={`${d.averageMastery}%`} />
          </dl>
          <Card>
            <ProgressBar name="Completion" value={d.completionPercentage} />
            <p className="mt-2 text-sm text-muted-foreground">{d.inProgressTopics} in progress · {d.notStartedTopics} not started</p>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <TopicList title="Weak topics" rows={d.weakTopics} empty="No weak topics." />
            <TopicList title="Revision due" rows={d.revisionDue} empty="Nothing is due." />
            <TaskSummary title="Today’s tasks" tasks={d.todaysTasks} empty="Nothing planned today." />
            <TaskSummary title="Upcoming tasks" tasks={d.upcomingTasks} empty="Nothing coming up." />
          </div>
        </div>
      </>
    )}</Query>
  )
}
