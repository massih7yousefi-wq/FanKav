using FanKav.Application.DTOs.Auth;
using FluentValidation;

namespace FanKav.Application.Validators;

public class ChangePasswordRequestValidator : AbstractValidator<ChangePasswordRequest>
{
    public ChangePasswordRequestValidator()
    {
        RuleFor(x => x.CurrentPassword)
            .NotEmpty().WithMessage("رمز فعلی الزامی است");

        RuleFor(x => x.NewPassword)
            .NotEmpty().WithMessage("رمز جدید الزامی است")
            .MinimumLength(8).WithMessage("رمز جدید باید حداقل ۸ کاراکتر باشد")
            .NotEqual(x => x.CurrentPassword).WithMessage("رمز جدید نباید با رمز فعلی یکسان باشد");
    }
}
