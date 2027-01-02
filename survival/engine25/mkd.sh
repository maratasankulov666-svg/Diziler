mkd () 
{ 
    { 
        echo "// Серия 16, часть $2";
        sed "s/words_d2/words_$1/" src/_h16.txt;
        cat
    } > src/ep16_$1.js;
    grep -q "ep16_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep16_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}

mke () 
{ 
    { 
        echo "// Серия 17, часть $2";
        sed "s/words_d2/words_$1/" src/_h17.txt;
        cat
    } > src/ep17_$1.js;
    grep -q "ep17_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep17_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}

mkf () 
{ 
    { 
        echo "// Серия 18, часть $2";
        sed "s/words_d2/words_$1/" src/_h18.txt;
        cat
    } > src/ep18_$1.js;
    grep -q "ep18_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep18_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}

mkn () 
{ 
    { 
        echo "// Серия 19, часть $2";
        sed "s/words_d2/words_$1/" src/_h19.txt;
        cat
    } > src/ep19_$1.js;
    grep -q "ep19_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep19_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}

mkj () 
{ 
    { 
        echo "// Серия 20, часть $2";
        sed "s/words_d2/words_$1/" src/_h20.txt;
        cat
    } > src/ep20_$1.js;
    grep -q "ep20_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep20_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}

mkk () 
{ 
    { 
        echo "// Серия 21, часть $2";
        sed "s/words_d2/words_$1/" src/_h21.txt;
        cat
    } > src/ep21_$1.js;
    grep -q "ep21_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep21_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}

mkr () 
{ 
    { 
        echo "// Серия 22, часть $2";
        sed "s/words_d2/words_$1/" src/_h22.txt;
        cat
    } > src/ep22_$1.js;
    grep -q "ep22_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep22_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}

mkv () 
{ 
    { 
        echo "// Серия 23, часть $2";
        sed "s/words_d2/words_$1/" src/_h23.txt;
        cat
    } > src/ep23_$1.js;
    grep -q "ep23_$1.js" src/main.js || sed -i "1s/^/import*as $1 from'.\/ep23_$1.js';/; s/const EP={gt,/const EP={gt,$1,/" src/main.js;
    ./chk.sh $1
}
