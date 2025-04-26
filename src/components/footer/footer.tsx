"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";

export const Footer = () => {
  const t = useTranslations("Footer");
  return (
    <>
      <footer className="bg-white flex flex-col lg:flex-row dark:bg-black p-4 text-shadow-2xs rounded-md select-none">
        <div className="text-xs text-gray-500 dark:text-gray-400 grow text-left lg:block hidden">
          {t.rich("Terms", {
            br: () => <br />,
            a: (chunk) => (
              <a
                href="http://www.koeri.boun.edu.tr/scripts/lst8.asp"
                target="_blank"
                className="text-blue-500 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300 mx-1"
              >
                {chunk}
              </a>
            ),
          })}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 grow text-center lg:text-right lg:hidden">
          <a
            href="http://www.koeri.boun.edu.tr/scripts/lst8.asp"
            target="_blank"
            className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {t("ShortTerms")}
          </a>
        </div>

        <div className="hidden lg:flex items-center justify-center lg:mt-0 mt-4">
  <Link
    href="https://arjenweb.vercel.app/"
    target="_blank"
    className="flex h-9 px-3 items-center space-x-2 rounded-md bg-gray-600 text-white shadow-sm transition duration-200 ease-in-out hover:opacity-90"
  >
    <img
      src="https://arjenweb.vercel.app/static/emoji/arjenpiksel7.gif"
      alt="Arjen GIF"
      className="h-6 w-6"
    />
    <span className="text-shadow text-sm font-medium">ArjenDev</span>
  </Link>
</div>


      </footer>
    </>
  );
};
