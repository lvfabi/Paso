import httpx

from . import provider
from .schemas import Exercise, INSTRUCTIONS, VariantRequest, VariantResponse

FALLBACK = VariantResponse(
    exercise_id="repaso_punto", template_id="correo_v1",
    skill_id="completar_formulario", difficulty=2, profile_id="demo02",
    challenge_id="correo_punto", instruction=INSTRUCTIONS["correo_punto"],
    origin="reviewed_fallback",
)


async def get_variant(request: VariantRequest) -> VariantResponse:
    try:
        exercise = await provider.propose(request)
        validated = Exercise.model_validate(
            exercise.model_dump() if isinstance(exercise, Exercise) else exercise
        )
        return VariantResponse(**validated.model_dump(), origin="ai")
    except (httpx.HTTPError, TimeoutError, ValueError, KeyError, TypeError, AttributeError):
        return FALLBACK
