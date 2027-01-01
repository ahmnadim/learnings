/* Buffer overflow কী, আর compiler-এর তালা কী করে। শেখার জন্য, শুধু নিজের যন্ত্রে।
   খালি:   gcc -w -O0 -fno-stack-protector -D_FORTIFY_SOURCE=0 overflow.c -o ov_bare
   পাহারা: gcc -w -O0 -fstack-protector-strong overflow.c -o ov_guard
   ASan:   gcc -w -g -fsanitize=address overflow.c -o ov_asan                       */
#include <stdio.h>
#include <string.h>
struct user { char name[8]; int is_admin; };

int main(int argc, char **argv) {
    struct user u = { "", 0 };
    char local[16];
    if (argc > 2) { strcpy(local, argv[2]); printf("local = %s\n", local); }  /* stack-এর সীমা দেখা হয় না */
    strcpy(u.name, argc > 1 ? argv[1] : "rina");                                /* name-এর সীমা দেখা হয় না */
    printf("name=%s is_admin=%d\n", u.name, u.is_admin);
    return 0;
}
