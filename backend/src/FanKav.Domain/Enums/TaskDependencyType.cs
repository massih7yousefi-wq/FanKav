namespace FanKav.Domain.Enums;

public enum TaskDependencyType
{
    FinishToStart = 0,
    StartToStart = 1,
    FinishToFinish = 2,
    StartToFinish = 3
}
