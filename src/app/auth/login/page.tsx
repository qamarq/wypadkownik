import { SignIn } from "@/components/sign-in";

export default function LoginPage() {
  // const res = await auth.api.signUpEmail({
  //   body: {
  //     name: "admin", // required
  //     email: "admin@example.com", // required
  //     password: "adminadmin", // required
  //     image: "https://example.com/image.png",
  //   },
  // });

  // await auth.api.signUpEmail({
  //   body: {
  //     name: "user", // required
  //     email: "jan.kowalski@zus.pl", // required
  //     password: "12345678", // required
  //     image: "https://example.com/image.png",
  //   },
  // });

  // console.log("Created user:", res);
  return (
    <div className="flex w-full flex-1 items-center justify-center">
      <SignIn />
    </div>
  );
}
