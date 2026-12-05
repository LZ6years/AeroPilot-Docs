import sys
from pathlib import Path
from src.core.plugins.configuration import load_plugin_config
from src.core.plugins.modules import ModuleRegistry
from src.uav.execution_step import ExecutionStep
from plugins.policies.uav_safety.config import UavSafetyConfig
from plugins.policies.uav_safety.safety import SafetySupervisor

config, _ = load_plugin_config(Path(sys.argv[1]))
registry = ModuleRegistry.from_config(config)
policy = next(c for c in registry.contributions
              if c.module_id == "policies.uav_safety" and c.id == "safety")
print("Effective limit:", policy.options["max_yaw_step_deg"])
for requested in (30, 45, 60, -60):
    supervisor = SafetySupervisor(UavSafetyConfig.from_dict(policy.options))
    step = ExecutionStep.tool_step("uav.turn_relative", {"yaw_deg": requested}, "offline check")
    result = supervisor.review_steps([step])
    print(requested, "->", result.steps[0].args["yaw_deg"],
          "| interventions:", len(result.interventions))
