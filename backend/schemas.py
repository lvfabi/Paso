from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

INSTRUCTIONS = {
    "correo_punto": "Compare el correo escrito con la tarjeta y revise dónde va el punto.",
    "correo_digito": "Compare el correo escrito con la tarjeta y revise el número antes de la arroba.",
}
CATALOG = {
    "repaso_punto": ("demo02", "correo_punto"),
    "repaso_digito": ("demo03", "correo_digito"),
}


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class VariantRequest(Contract):
    template_id: Literal["correo_v1"]
    skill_id: Literal["completar_formulario"]
    difficulty: Literal[2]
    hints: int = Field(ge=0, le=999)
    incorrect: int = Field(ge=0, le=999)


class Exercise(Contract):
    exercise_id: Literal["repaso_punto", "repaso_digito"]
    template_id: Literal["correo_v1"]
    skill_id: Literal["completar_formulario"]
    difficulty: Literal[2]
    profile_id: Literal["demo02", "demo03"]
    challenge_id: Literal["correo_punto", "correo_digito"]
    instruction: str = Field(min_length=1, max_length=120)

    @model_validator(mode="after")
    def check_catalog(self):
        if CATALOG[self.exercise_id] != (self.profile_id, self.challenge_id):
            raise ValueError("Combinación fuera del catálogo")
        if INSTRUCTIONS[self.challenge_id] != self.instruction:
            raise ValueError("Instrucción fuera del catálogo")
        return self


class VariantResponse(Exercise):
    origin: Literal["ai", "reviewed_fallback"]
